import express from 'express';
import { db } from '../db.ts';
import { requireAuth, requireRole } from '../middleware/auth.ts';
import type { AuthenticatedRequest } from '../middleware/auth.ts';

const router = express.Router();

const VALID_CATEGORIES = new Set([
  'agriculture',
  'construction',
  'shop_helper',
  'loading_transport',
  'cleaning_maintenance',
  'general_labour',
]);

function formatLocalDate(offsetDays = 0): string {
  const now = new Date();
  now.setDate(now.getDate() + offsetDays);
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

router.get('/', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const location = typeof req.query.location === 'string' ? req.query.location.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const availability = typeof req.query.availability === 'string' ? req.query.availability.trim() : '';
    const minWage = req.query.minWage ? Number.parseInt(String(req.query.minWage), 10) : 0;

    const conditions: string[] = ["j.status != 'closed'"];
    const params: Array<string | number> = [];

    if (location) {
      conditions.push('LOWER(j.location) LIKE ?');
      params.push(`%${location.toLowerCase()}%`);
    }
    if (category && VALID_CATEGORIES.has(category)) {
      conditions.push('j.category = ?');
      params.push(category);
    }
    if (minWage > 0 && Number.isFinite(minWage)) {
      conditions.push('j.wage >= ?');
      params.push(minWage);
    }
    if (availability === 'today') {
      conditions.push('j.work_date = ?');
      params.push(formatLocalDate(0));
    } else if (availability === 'tomorrow') {
      conditions.push('j.work_date = ?');
      params.push(formatLocalDate(1));
    } else if (availability === 'this_week') {
      conditions.push('j.work_date >= ? AND j.work_date <= ?');
      params.push(formatLocalDate(0), formatLocalDate(7));
    }
    if (q) {
      const terms = q
        .toLowerCase()
        .split(/\s+/)
        .filter((t) => t.length >= 2)
        .slice(0, 6);
      if (terms.length > 0) {
        const termClauses = terms.map(
          () => '(LOWER(j.title) LIKE ? OR LOWER(j.description) LIKE ? OR LOWER(j.location) LIKE ? OR LOWER(j.category) LIKE ?)'
        );
        conditions.push(`(${termClauses.join(' OR ')})`);
        for (const t of terms) {
          const like = `%${t}%`;
          params.push(like, like, like, like);
        }
      }
    }

    const sql = `
      SELECT
        j.id,
        j.employer_id,
        j.title,
        j.category,
        j.description,
        j.location,
        j.worker_count,
        j.confirmed_count,
        j.wage,
        j.work_date,
        j.start_time,
        j.end_time,
        j.status,
        j.created_at,
        u.real_name AS employer_name,
        u.username AS employer_username,
        a.status AS my_application_status,
        a.id AS my_application_id
      FROM jobs j
      JOIN users u ON u.id = j.employer_id
      LEFT JOIN applications a ON a.job_id = j.id AND a.worker_id = ?
      WHERE ${conditions.join(' AND ')}
      ORDER BY
        CASE WHEN j.confirmed_count < j.worker_count AND j.status = 'open' THEN 0 ELSE 1 END,
        j.work_date ASC,
        j.id DESC
      LIMIT 100
    `;

    const rows = db.prepare(sql).all(req.user!.id, ...params) as Array<{
      id: number;
      employer_id: number;
      title: string;
      category: string;
      description: string;
      location: string;
      worker_count: number;
      confirmed_count: number;
      wage: number;
      work_date: string;
      start_time: string;
      end_time: string;
      status: string;
      created_at: string;
      employer_name: string;
      employer_username: string;
      my_application_status: string | null;
      my_application_id: number | null;
    }>;

    const jobs = rows.map((r) => ({
      id: r.id,
      employerId: r.employer_id,
      employerName: r.employer_name,
      employerUsername: r.employer_username,
      title: r.title,
      category: r.category,
      description: r.description,
      location: r.location,
      workerCount: r.worker_count,
      confirmedCount: r.confirmed_count,
      remainingVacancies: Math.max(0, r.worker_count - r.confirmed_count),
      wage: r.wage,
      workDate: r.work_date,
      startTime: r.start_time,
      endTime: r.end_time,
      status: r.status,
      createdAt: r.created_at,
      myApplicationStatus: r.my_application_status,
      myApplicationId: r.my_application_id,
    }));

    res.json({ jobs });
  } catch (err) {
    console.error('[WorkBridge] List jobs error:', err);
    res.status(500).json({ error: 'Could not load job listings.' });
  }
});

router.post('/', requireAuth, requireRole('employer'), (req: AuthenticatedRequest, res) => {
  try {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : '';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
    const location = typeof req.body?.location === 'string' ? req.body.location.trim() : '';
    const workerCount = Number.parseInt(String(req.body?.workerCount), 10);
    const wage = Number.parseInt(String(req.body?.wage), 10);
    const workDate = typeof req.body?.workDate === 'string' ? req.body.workDate.trim() : '';
    const startTime = typeof req.body?.startTime === 'string' ? req.body.startTime.trim() : '';
    const endTime = typeof req.body?.endTime === 'string' ? req.body.endTime.trim() : '';

    if (title.length < 2 || title.length > 120) {
      res.status(400).json({ error: 'Job title must be between 2 and 120 characters.' });
      return;
    }
    if (!VALID_CATEGORIES.has(category)) {
      res.status(400).json({ error: 'Please select a valid job category.' });
      return;
    }
    if (description.length < 3 || description.length > 1000) {
      res.status(400).json({ error: 'Job description must be between 3 and 1000 characters.' });
      return;
    }
    if (location.length < 2 || location.length > 100) {
      res.status(400).json({ error: 'Please provide a valid work location.' });
      return;
    }
    if (!Number.isInteger(workerCount) || workerCount < 1 || workerCount > 500) {
      res.status(400).json({ error: 'Workers required must be between 1 and 500.' });
      return;
    }
    if (!Number.isInteger(wage) || wage < 50 || wage > 100000) {
      res.status(400).json({ error: 'Daily wage must be between ₹50 and ₹100,000.' });
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(workDate)) {
      res.status(400).json({ error: 'Work date must be in YYYY-MM-DD format.' });
      return;
    }
    if (!/^\d{2}:\d{2}$/.test(startTime) || !/^\d{2}:\d{2}$/.test(endTime)) {
      res.status(400).json({ error: 'Start and end times must be in HH:MM format.' });
      return;
    }

    const createTx = db.transaction(() => {
      const insert = db
        .prepare(
          `INSERT INTO jobs (employer_id, title, category, description, location, worker_count, confirmed_count, wage, work_date, start_time, end_time, status)
           VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, 'open')`
        )
        .run(req.user!.id, title, category, description, location, workerCount, wage, workDate, startTime, endTime);

      const jobId = Number(insert.lastInsertRowid);

      db.prepare(
        `INSERT INTO notifications (user_id, title, message, type, related_job_id)
         VALUES (?, ?, ?, 'job_posted', ?)`
      ).run(
        req.user!.id,
        'Job Published',
        `Your job "${title}" in ${location} for ${workerCount} workers at ₹${wage}/day is now live.`,
        jobId
      );

      return jobId;
    });

    const jobId = createTx();
    const created = db.prepare('SELECT * FROM jobs WHERE id = ?').get(jobId) as {
      id: number;
      employer_id: number;
      title: string;
      category: string;
      description: string;
      location: string;
      worker_count: number;
      confirmed_count: number;
      wage: number;
      work_date: string;
      start_time: string;
      end_time: string;
      status: string;
      created_at: string;
    };

    res.status(201).json({
      job: {
        id: created.id,
        employerId: created.employer_id,
        employerName: req.user!.realName,
        employerUsername: req.user!.username,
        title: created.title,
        category: created.category,
        description: created.description,
        location: created.location,
        workerCount: created.worker_count,
        confirmedCount: created.confirmed_count,
        remainingVacancies: created.worker_count - created.confirmed_count,
        wage: created.wage,
        workDate: created.work_date,
        startTime: created.start_time,
        endTime: created.end_time,
        status: created.status,
        createdAt: created.created_at,
      },
    });
  } catch (err) {
    console.error('[WorkBridge] Create job error:', err);
    res.status(500).json({ error: 'Could not publish job.' });
  }
});

router.get('/employer/mine', requireAuth, requireRole('employer'), (req: AuthenticatedRequest, res) => {
  try {
    const jobRows = db
      .prepare(
        `SELECT * FROM jobs
         WHERE employer_id = ?
         ORDER BY id DESC`
      )
      .all(req.user!.id) as Array<{
      id: number;
      employer_id: number;
      title: string;
      category: string;
      description: string;
      location: string;
      worker_count: number;
      confirmed_count: number;
      wage: number;
      work_date: string;
      start_time: string;
      end_time: string;
      status: string;
      created_at: string;
    }>;

    const appStmt = db.prepare(
      `SELECT
         a.id AS application_id,
         a.job_id,
         a.worker_id,
         a.status,
         a.applied_at,
         u.real_name,
         u.username,
         u.mobile,
         u.city
       FROM applications a
       JOIN users u ON u.id = a.worker_id
       WHERE a.job_id = ?
       ORDER BY
         CASE a.status WHEN 'pending' THEN 0 WHEN 'accepted' THEN 1 ELSE 2 END,
         a.applied_at DESC`
    );

    const jobs = jobRows.map((j) => {
      const applicants = (
        appStmt.all(j.id) as Array<{
          application_id: number;
          job_id: number;
          worker_id: number;
          status: string;
          applied_at: string;
          real_name: string;
          username: string;
          mobile: string;
          city: string;
        }>
      ).map((a) => ({
        applicationId: a.application_id,
        jobId: a.job_id,
        workerId: a.worker_id,
        status: a.status,
        appliedAt: a.applied_at,
        realName: a.real_name,
        username: a.username,
        mobile: a.mobile,
        city: a.city,
      }));

      return {
        id: j.id,
        employerId: j.employer_id,
        employerName: req.user!.realName,
        title: j.title,
        category: j.category,
        description: j.description,
        location: j.location,
        workerCount: j.worker_count,
        confirmedCount: j.confirmed_count,
        remainingVacancies: Math.max(0, j.worker_count - j.confirmed_count),
        applicationsCount: applicants.length,
        wage: j.wage,
        workDate: j.work_date,
        startTime: j.start_time,
        endTime: j.end_time,
        status: j.status,
        createdAt: j.created_at,
        applicants,
      };
    });

    res.json({ jobs });
  } catch (err) {
    console.error('[WorkBridge] Employer jobs error:', err);
    res.status(500).json({ error: 'Could not load your posted jobs.' });
  }
});

router.patch('/:id/status', requireAuth, requireRole('employer'), (req: AuthenticatedRequest, res) => {
  try {
    const jobId = Number.parseInt(req.params.id, 10);
    const nextStatus = req.body?.status;

    if (!Number.isInteger(jobId) || jobId <= 0) {
      res.status(400).json({ error: 'Invalid job ID.' });
      return;
    }
    if (nextStatus !== 'open' && nextStatus !== 'closed') {
      res.status(400).json({ error: 'Status must be open or closed.' });
      return;
    }

    const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(jobId) as
      | { id: number; employer_id: number; worker_count: number; confirmed_count: number }
      | undefined;

    if (!job) {
      res.status(404).json({ error: 'Job not found.' });
      return;
    }
    if (job.employer_id !== req.user!.id) {
      res.status(403).json({ error: 'You can only manage jobs you created.' });
      return;
    }

    const resolvedStatus =
      nextStatus === 'open' && job.confirmed_count >= job.worker_count ? 'filled' : nextStatus;

    db.prepare('UPDATE jobs SET status = ? WHERE id = ?').run(resolvedStatus, jobId);
    res.json({ success: true, status: resolvedStatus });
  } catch (err) {
    console.error('[WorkBridge] Update job status error:', err);
    res.status(500).json({ error: 'Could not update job status.' });
  }
});

export default router;
