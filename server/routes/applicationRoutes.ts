import express from 'express';
import { db } from '../db.ts';
import { requireAuth, requireRole } from '../middleware/auth.ts';
import type { AuthenticatedRequest } from '../middleware/auth.ts';

const router = express.Router();

router.post('/', requireAuth, requireRole('worker'), (req: AuthenticatedRequest, res) => {
  try {
    const jobId = Number.parseInt(String(req.body?.jobId), 10);
    if (!Number.isInteger(jobId) || jobId <= 0) {
      res.status(400).json({ error: 'Valid job ID is required.' });
      return;
    }

    const applyTx = db.transaction(() => {
      const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(jobId) as
        | {
            id: number;
            employer_id: number;
            title: string;
            location: string;
            worker_count: number;
            confirmed_count: number;
            status: string;
          }
        | undefined;

      if (!job) {
        return { errorStatus: 404, error: 'Job not found.' };
      }
      if (job.status !== 'open' || job.confirmed_count >= job.worker_count) {
        return { errorStatus: 409, error: 'This job has no remaining vacancies.' };
      }

      const duplicate = db
        .prepare('SELECT id FROM applications WHERE job_id = ? AND worker_id = ?')
        .get(jobId, req.user!.id) as { id: number } | undefined;

      if (duplicate) {
        return { errorStatus: 409, error: 'You have already applied for this job.' };
      }

      const insert = db
        .prepare("INSERT INTO applications (job_id, worker_id, status) VALUES (?, ?, 'pending')")
        .run(jobId, req.user!.id);

      const applicationId = Number(insert.lastInsertRowid);

      db.prepare(
        `INSERT INTO notifications (user_id, title, message, type, related_job_id, related_application_id)
         VALUES (?, ?, ?, 'application_received', ?, ?)`
      ).run(
        job.employer_id,
        'New Worker Application',
        `${req.user!.realName} (@${req.user!.username}) from ${req.user!.city} applied for "${job.title}".`,
        job.id,
        applicationId
      );

      return {
        errorStatus: null,
        applicationId: Number(insert.lastInsertRowid),
      };
    });

    const result = applyTx.immediate();
    if (result.errorStatus) {
      res.status(result.errorStatus).json({ error: result.error });
      return;
    }

    res.status(201).json({
      application: {
        id: result.applicationId,
        jobId,
        workerId: req.user!.id,
        status: 'pending',
      },
    });
  } catch (err) {
    console.error('[WorkBridge] Apply error:', err);
    res.status(500).json({ error: 'Could not submit application.' });
  }
});

router.get('/mine', requireAuth, requireRole('worker'), (req: AuthenticatedRequest, res) => {
  try {
    const rows = db
      .prepare(
        `SELECT
           a.id,
           a.job_id,
           a.status,
           a.applied_at,
           a.updated_at,
           j.title,
           j.category,
           j.description,
           j.location,
           j.wage,
           j.work_date,
           j.start_time,
           j.end_time,
           j.worker_count,
           j.confirmed_count,
           j.status AS job_status,
           u.real_name AS employer_name,
           u.mobile AS employer_mobile
         FROM applications a
         JOIN jobs j ON j.id = a.job_id
         JOIN users u ON u.id = j.employer_id
         WHERE a.worker_id = ?
         ORDER BY a.applied_at DESC, a.id DESC`
      )
      .all(req.user!.id) as Array<{
      id: number;
      job_id: number;
      status: string;
      applied_at: string;
      updated_at: string;
      title: string;
      category: string;
      description: string;
      location: string;
      wage: number;
      work_date: string;
      start_time: string;
      end_time: string;
      worker_count: number;
      confirmed_count: number;
      job_status: string;
      employer_name: string;
      employer_mobile: string;
    }>;

    const applications = rows.map((r) => ({
      id: r.id,
      jobId: r.job_id,
      status: r.status,
      appliedAt: r.applied_at,
      updatedAt: r.updated_at,
      title: r.title,
      category: r.category,
      description: r.description,
      location: r.location,
      wage: r.wage,
      workDate: r.work_date,
      startTime: r.start_time,
      endTime: r.end_time,
      workerCount: r.worker_count,
      confirmedCount: r.confirmed_count,
      remainingVacancies: Math.max(0, r.worker_count - r.confirmed_count),
      jobStatus: r.job_status,
      employerName: r.employer_name,
      employerMobile: r.status === 'accepted' ? r.employer_mobile : undefined,
    }));

    res.json({ applications });
  } catch (err) {
    console.error('[WorkBridge] My applications error:', err);
    res.status(500).json({ error: 'Could not load your applications.' });
  }
});

router.patch('/:id/status', requireAuth, requireRole('employer'), (req: AuthenticatedRequest, res) => {
  try {
    const applicationId = Number.parseInt(req.params.id, 10);
    const decision = req.body?.status;

    if (!Number.isInteger(applicationId) || applicationId <= 0) {
      res.status(400).json({ error: 'Invalid application ID.' });
      return;
    }
    if (decision !== 'accepted' && decision !== 'rejected') {
      res.status(400).json({ error: 'Decision must be accepted or rejected.' });
      return;
    }

    const decideTx = db.transaction(() => {
      const appRow = db
        .prepare(
          `SELECT
             a.id,
             a.job_id,
             a.worker_id,
             a.status,
             j.employer_id,
             j.title,
             j.location,
             j.work_date,
             j.worker_count,
             j.confirmed_count,
             j.status AS job_status
           FROM applications a
           JOIN jobs j ON j.id = a.job_id
           WHERE a.id = ?`
        )
        .get(applicationId) as
        | {
            id: number;
            job_id: number;
            worker_id: number;
            status: string;
            employer_id: number;
            title: string;
            location: string;
            work_date: string;
            worker_count: number;
            confirmed_count: number;
            job_status: string;
          }
        | undefined;

      if (!appRow) {
        return { errorStatus: 404, error: 'Application not found.' };
      }
      if (appRow.employer_id !== req.user!.id) {
        return { errorStatus: 403, error: 'You can only manage applicants for your own jobs.' };
      }
      if (appRow.status !== 'pending') {
        return { errorStatus: 409, error: `This application has already been ${appRow.status}.` };
      }

      if (decision === 'accepted') {
        if (appRow.confirmed_count >= appRow.worker_count) {
          return {
            errorStatus: 409,
            error: 'All vacancies for this job are already filled. Cannot overbook.',
          };
        }

        const updatedJob = db
          .prepare(
            `UPDATE jobs
             SET confirmed_count = confirmed_count + 1,
                 status = CASE WHEN confirmed_count + 1 >= worker_count THEN 'filled' ELSE status END
             WHERE id = ? AND confirmed_count < worker_count`
          )
          .run(appRow.job_id);

        if (updatedJob.changes === 0) {
          return {
            errorStatus: 409,
            error: 'All vacancies for this job are already filled. Cannot overbook.',
          };
        }

        db.prepare("UPDATE applications SET status = 'accepted', updated_at = datetime('now') WHERE id = ?").run(
          applicationId
        );

        db.prepare(
          `INSERT INTO notifications (user_id, title, message, type, related_job_id, related_application_id)
           VALUES (?, ?, ?, 'application_accepted', ?, ?)`
        ).run(
          appRow.worker_id,
          'Application Accepted!',
          `Great news! ${req.user!.realName} accepted your application for "${appRow.title}" in ${appRow.location} on ${appRow.work_date}.`,
          appRow.job_id,
          applicationId
        );

        return {
          errorStatus: null,
          status: 'accepted',
          confirmedCount: appRow.confirmed_count + 1,
          remainingVacancies: Math.max(0, appRow.worker_count - (appRow.confirmed_count + 1)),
        };
      }

      // Rejecting keeps vacancy slot open
      db.prepare("UPDATE applications SET status = 'rejected', updated_at = datetime('now') WHERE id = ?").run(
        applicationId
      );

      db.prepare(
        `INSERT INTO notifications (user_id, title, message, type, related_job_id, related_application_id)
         VALUES (?, ?, ?, 'application_rejected', ?, ?)`
      ).run(
        appRow.worker_id,
        'Application Update',
        `Your application for "${appRow.title}" in ${appRow.location} was not selected. Explore other open jobs nearby.`,
        appRow.job_id,
        applicationId
      );

      return {
        errorStatus: null,
        status: 'rejected',
        confirmedCount: appRow.confirmed_count,
        remainingVacancies: Math.max(0, appRow.worker_count - appRow.confirmed_count),
      };
    });

    const result = decideTx.immediate();
    if (result.errorStatus) {
      res.status(result.errorStatus).json({ error: result.error });
      return;
    }

    res.json({
      success: true,
      status: result.status,
      confirmedCount: result.confirmedCount,
      remainingVacancies: result.remainingVacancies,
    });
  } catch (err) {
    console.error('[WorkBridge] Application decision error:', err);
    res.status(500).json({ error: 'Could not process application decision.' });
  }
});

export default router;
