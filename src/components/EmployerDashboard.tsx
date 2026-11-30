import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Check, X, AlertTriangle, Briefcase, Users } from 'lucide-react';
import type {
  EmployerJob,
  JobCategory,
  NotificationItem,
  SupportedLanguage,
  User,
} from '../types';
import { formatJobSpeechSummary, TRANSLATIONS } from '../i18n/translations';
import { api } from '../services/api';
import type { ActiveTab } from './TopNav';
import { VoiceMicHub } from './VoiceMicHub';
import { SpeakButton } from './SpeakButton';
import { NotificationsPanel } from './NotificationsPanel';
import { SettingsPanel } from './SettingsPanel';

interface EmployerDashboardProps {
  user: User;
  language: SupportedLanguage;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  notifications: NotificationItem[];
  onRefreshNotifications: () => Promise<void>;
  onAccountDeleted: (message: string) => void;
}

const CATEGORIES: JobCategory[] = [
  'agriculture',
  'construction',
  'shop_helper',
  'loading_transport',
  'cleaning_maintenance',
  'general_labour',
];

interface DraftJobForm {
  title: string;
  category: JobCategory;
  description: string;
  workerCount: string;
  location: string;
  workDate: string;
  wage: string;
  startTime: string;
  endTime: string;
  missingFields: string[];
}

export function EmployerDashboard({
  user,
  language,
  activeTab,
  onTabChange,
  notifications,
  onRefreshNotifications,
  onAccountDeleted,
}: EmployerDashboardProps) {
  const t = TRANSLATIONS[language];

  const [transcript, setTranscript] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [draftJob, setDraftJob] = useState<DraftJobForm | null>(null);
  const [publishing, setPublishing] = useState(false);

  const [jobs, setJobs] = useState<EmployerJob[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [decidingAppId, setDecidingAppId] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadEmployerJobs = useCallback(async () => {
    setLoadingJobs(true);
    try {
      const res = await api.jobs.employerMine();
      setJobs(res.jobs);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not load your jobs.');
    } finally {
      setLoadingJobs(false);
    }
  }, []);

  useEffect(() => {
    loadEmployerJobs();
  }, [loadEmployerJobs]);

  const handleExtractJob = async (speechLang: SupportedLanguage) => {
    if (!transcript.trim()) return;
    setExtracting(true);
    setErrorMsg(null);
    setStatusMessage(null);
    try {
      const { extracted } = await api.voice.extractJob(transcript, speechLang);
      setDraftJob({
        title: extracted.title || '',
        category: extracted.category || 'general_labour',
        description: extracted.description || transcript.trim(),
        workerCount: extracted.workerCount ? String(extracted.workerCount) : '',
        location: extracted.location || '',
        workDate: extracted.workDate || '',
        wage: extracted.wage ? String(extracted.wage) : '',
        startTime: extracted.startTime || '08:00',
        endTime: extracted.endTime || '17:00',
        missingFields: extracted.missingFields || [],
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not extract job details.');
    } finally {
      setExtracting(false);
    }
  };

  const handlePublishJob = async (e: FormEvent) => {
    e.preventDefault();
    if (!draftJob) return;
    setErrorMsg(null);

    const workerCount = Number.parseInt(draftJob.workerCount, 10);
    const wage = Number.parseInt(draftJob.wage, 10);

    if (
      !draftJob.title.trim() ||
      !draftJob.description.trim() ||
      !draftJob.location.trim() ||
      !draftJob.workDate ||
      !Number.isInteger(workerCount) ||
      workerCount < 1 ||
      !Number.isInteger(wage) ||
      wage < 50
    ) {
      setErrorMsg(t.validationRequiredFields);
      return;
    }

    setPublishing(true);
    try {
      await api.jobs.create({
        title: draftJob.title.trim(),
        category: draftJob.category,
        description: draftJob.description.trim(),
        location: draftJob.location.trim(),
        workerCount,
        wage,
        workDate: draftJob.workDate,
        startTime: draftJob.startTime,
        endTime: draftJob.endTime,
      });
      setDraftJob(null);
      setTranscript('');
      setStatusMessage(t.jobPublishedSuccess);
      await Promise.all([loadEmployerJobs(), onRefreshNotifications()]);
      onTabChange('secondary');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not publish job.');
    } finally {
      setPublishing(false);
    }
  };

  const handleApplicantDecision = async (applicationId: number, status: 'accepted' | 'rejected') => {
    setDecidingAppId(applicationId);
    setErrorMsg(null);
    try {
      await api.applications.decide(applicationId, status);
      await Promise.all([loadEmployerJobs(), onRefreshNotifications()]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not update application.');
    } finally {
      setDecidingAppId(null);
    }
  };

  const handleToggleJobOpen = async (job: EmployerJob) => {
    setErrorMsg(null);
    try {
      const nextStatus = job.status === 'closed' ? 'open' : 'closed';
      await api.jobs.updateStatus(job.id, nextStatus);
      await loadEmployerJobs();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not update job status.');
    }
  };

  const handleMarkRead = async (id: number) => {
    await api.notifications.markRead(id);
    await onRefreshNotifications();
  };

  const handleMarkAllRead = async () => {
    await api.notifications.markAllRead();
    await onRefreshNotifications();
  };

  const draftSummarySpeech = draftJob
    ? `${draftJob.title || t.categories[draftJob.category]}. ${draftJob.workerCount || '?'} ${t.workersNeeded}. ${
        draftJob.location || '?'
      }. ${draftJob.workDate || ''}. ${draftJob.wage || '?'} ${t.perDay}.`
    : '';

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 md:pb-12 space-y-8">
      {/* Greeting Header */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111C14]">
            {t.welcomeGreeting}, {user.realName}
          </h1>
          <p className="text-sm sm:text-base text-[#3F5345] mt-1">
            {user.city} · {t.employerSubtitle}
          </p>
        </div>
        <SpeakButton text={`${t.welcomeGreeting} ${user.realName}. ${t.employerSubtitle}`} language={language} />
      </section>

      {statusMessage ? (
        <div className="rounded-2xl bg-[#EEF6F0] border border-[#14532D]/25 px-4 py-3 text-sm font-semibold text-[#14532D]">
          {statusMessage}
        </div>
      ) : null}

      {errorMsg ? (
        <div role="alert" className="rounded-2xl bg-[#FEF2F2] border border-[#DC2626]/25 px-4 py-3 text-sm font-medium text-[#991B1B]">
          {errorMsg}
        </div>
      ) : null}

      {activeTab === 'primary' ? (
        <>
          <VoiceMicHub
            mode="employer"
            uiLanguage={language}
            transcript={transcript}
            onTranscriptChange={setTranscript}
            onSubmitTranscript={handleExtractJob}
            isProcessing={extracting}
          />

          {/* Editable Confirmation Form (shown only after voice/text extraction) */}
          {draftJob ? (
            <section className="rounded-3xl bg-white border border-[#14532D]/20 p-5 sm:p-8 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#14532D]/10">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#111C14]">{t.confirmJobTitle}</h2>
                  <p className="text-sm text-[#4B5E50] mt-1">{t.confirmJobSubtitle}</p>
                </div>
                <SpeakButton text={draftSummarySpeech} language={language} />
              </div>

              {draftJob.missingFields.length > 0 ? (
                <div className="flex items-start gap-3 rounded-2xl bg-[#FFFBEB] border border-[#D97706]/30 px-4 py-3 text-sm text-[#92400E]">
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{t.missingFieldsWarning}</span>
                </div>
              ) : null}

              <form onSubmit={handlePublishJob} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="draft-title" className="block text-sm font-semibold text-[#111C14] mb-1">
                      {t.fieldJobTitle}
                    </label>
                    <input
                      id="draft-title"
                      type="text"
                      required
                      value={draftJob.title}
                      onChange={(e) => setDraftJob({ ...draftJob, title: e.target.value })}
                      className="w-full rounded-xl border border-[#14532D]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-base min-h-[44px] focus:outline-none focus:border-[#14532D] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label htmlFor="draft-category" className="block text-sm font-semibold text-[#111C14] mb-1">
                      {t.fieldCategory}
                    </label>
                    <select
                      id="draft-category"
                      value={draftJob.category}
                      onChange={(e) => setDraftJob({ ...draftJob, category: e.target.value as JobCategory })}
                      className="w-full rounded-xl border border-[#14532D]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-base min-h-[44px] focus:outline-none focus:border-[#14532D] focus:bg-white"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {t.categories[cat]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="draft-desc" className="block text-sm font-semibold text-[#111C14] mb-1">
                    {t.fieldDescription}
                  </label>
                  <textarea
                    id="draft-desc"
                    rows={2}
                    required
                    value={draftJob.description}
                    onChange={(e) => setDraftJob({ ...draftJob, description: e.target.value })}
                    className="w-full rounded-xl border border-[#14532D]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-base focus:outline-none focus:border-[#14532D] focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="draft-workers" className="block text-sm font-semibold text-[#111C14] mb-1">
                      {t.fieldWorkersRequired}
                    </label>
                    <input
                      id="draft-workers"
                      type="number"
                      min={1}
                      max={500}
                      required
                      value={draftJob.workerCount}
                      onChange={(e) => setDraftJob({ ...draftJob, workerCount: e.target.value })}
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-base font-tabular min-h-[44px] focus:outline-none focus:bg-white ${
                        !draftJob.workerCount
                          ? 'border-[#D97706] bg-[#FFFBEB]'
                          : 'border-[#14532D]/20 bg-[#FAF8F3] focus:border-[#14532D]'
                      }`}
                    />
                  </div>

                  <div>
                    <label htmlFor="draft-wage" className="block text-sm font-semibold text-[#111C14] mb-1">
                      {t.fieldDailyWage}
                    </label>
                    <input
                      id="draft-wage"
                      type="number"
                      min={50}
                      max={100000}
                      required
                      value={draftJob.wage}
                      onChange={(e) => setDraftJob({ ...draftJob, wage: e.target.value })}
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-base font-tabular min-h-[44px] focus:outline-none focus:bg-white ${
                        !draftJob.wage
                          ? 'border-[#D97706] bg-[#FFFBEB]'
                          : 'border-[#14532D]/20 bg-[#FAF8F3] focus:border-[#14532D]'
                      }`}
                    />
                  </div>

                  <div>
                    <label htmlFor="draft-location" className="block text-sm font-semibold text-[#111C14] mb-1">
                      {t.fieldLocation}
                    </label>
                    <input
                      id="draft-location"
                      type="text"
                      required
                      value={draftJob.location}
                      onChange={(e) => setDraftJob({ ...draftJob, location: e.target.value })}
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-base min-h-[44px] focus:outline-none focus:bg-white ${
                        !draftJob.location
                          ? 'border-[#D97706] bg-[#FFFBEB]'
                          : 'border-[#14532D]/20 bg-[#FAF8F3] focus:border-[#14532D]'
                      }`}
                    />
                  </div>

                  <div>
                    <label htmlFor="draft-date" className="block text-sm font-semibold text-[#111C14] mb-1">
                      {t.fieldWorkDate}
                    </label>
                    <input
                      id="draft-date"
                      type="date"
                      required
                      value={draftJob.workDate}
                      onChange={(e) => setDraftJob({ ...draftJob, workDate: e.target.value })}
                      className="w-full rounded-xl border border-[#14532D]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-base font-tabular min-h-[44px] focus:outline-none focus:border-[#14532D] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label htmlFor="draft-start" className="block text-sm font-semibold text-[#111C14] mb-1">
                      {t.fieldStartTime}
                    </label>
                    <input
                      id="draft-start"
                      type="time"
                      required
                      value={draftJob.startTime}
                      onChange={(e) => setDraftJob({ ...draftJob, startTime: e.target.value })}
                      className="w-full rounded-xl border border-[#14532D]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-base font-tabular min-h-[44px] focus:outline-none focus:border-[#14532D] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label htmlFor="draft-end" className="block text-sm font-semibold text-[#111C14] mb-1">
                      {t.fieldEndTime}
                    </label>
                    <input
                      id="draft-end"
                      type="time"
                      required
                      value={draftJob.endTime}
                      onChange={(e) => setDraftJob({ ...draftJob, endTime: e.target.value })}
                      className="w-full rounded-xl border border-[#14532D]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-base font-tabular min-h-[44px] focus:outline-none focus:border-[#14532D] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setDraftJob(null)}
                    className="px-5 py-3 rounded-xl border border-[#14532D]/20 bg-white hover:bg-[#F2EFE6] text-sm font-semibold text-[#2D4233] min-h-[48px] cursor-pointer"
                  >
                    {t.cancelEdit}
                  </button>
                  <button
                    type="submit"
                    disabled={publishing}
                    className="px-6 py-3 rounded-xl bg-[#14532D] hover:bg-[#166534] disabled:opacity-50 text-white text-base font-semibold min-h-[48px] cursor-pointer"
                  >
                    {publishing ? t.publishingJob : t.publishJobBtn}
                  </button>
                </div>
              </form>
            </section>
          ) : null}
        </>
      ) : null}

      {activeTab === 'secondary' ? (
        <section className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-bold text-[#111C14]">
              {t.activeJobsTitle} <span className="font-tabular text-[#15803D]">({jobs.length})</span>
            </h2>
          </div>

          {loadingJobs ? (
            <div className="h-48 rounded-3xl bg-white border border-[#14532D]/10 animate-pulse" />
          ) : jobs.length === 0 ? (
            <div className="rounded-3xl bg-white border border-[#14532D]/15 p-10 text-center">
              <Briefcase className="w-10 h-10 text-[#14532D]/35 mx-auto mb-3" />
              <p className="text-lg font-bold text-[#111C14]">{t.noEmployerJobsYet}</p>
              <p className="text-sm text-[#4B5E50] mt-1">{t.noEmployerJobsHint}</p>
              <button
                type="button"
                onClick={() => onTabChange('primary')}
                className="mt-4 px-5 py-2.5 rounded-xl bg-[#14532D] text-white text-sm font-semibold min-h-[44px] cursor-pointer"
              >
                {t.navPostVoice}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {jobs.map((job) => {
                const statusLabel =
                  job.status === 'filled'
                    ? t.jobStatusFilled
                    : job.status === 'closed'
                      ? t.jobStatusClosed
                      : t.jobStatusOpen;

                return (
                  <article
                    key={job.id}
                    className="rounded-3xl bg-white border border-[#14532D]/15 p-5 sm:p-7 space-y-5"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-4 border-b border-[#14532D]/10">
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-[#15803D]">
                          {t.categories[job.category] || job.category} · {statusLabel}
                        </p>
                        <h3 className="font-display text-2xl font-bold text-[#111C14]">{job.title}</h3>
                        <p className="text-sm text-[#2D4233]">
                          {job.location} · <span className="font-tabular">{job.workDate}</span> ·{' '}
                          <span className="font-tabular">
                            {job.startTime} – {job.endTime}
                          </span>{' '}
                          · <span className="font-tabular font-semibold text-[#14532D]">₹{job.wage} / {t.perDay}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <SpeakButton text={formatJobSpeechSummary(job, language)} language={language} compact />
                        <button
                          type="button"
                          onClick={() => handleToggleJobOpen(job)}
                          className="px-4 py-2 rounded-xl border border-[#14532D]/20 bg-[#FAF8F3] hover:bg-[#EAE6DA] text-sm font-semibold text-[#14532D] min-h-[44px] cursor-pointer"
                        >
                          {job.status === 'closed' ? t.reopenJobBtn : t.closeJobBtn}
                        </button>
                      </div>
                    </div>

                    {/* 4-column tabular vacancy counters */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3 border-b border-[#14532D]/10">
                      <div>
                        <p className="text-xs text-[#4B5E50]">{t.totalVacancies}</p>
                        <p className="font-tabular text-2xl font-bold text-[#111C14] mt-0.5">{job.workerCount}</p>
                      </div>
                      <div>
                        <p className="text-xs text-[#4B5E50]">{t.applicationsReceived}</p>
                        <p className="font-tabular text-2xl font-bold text-[#111C14] mt-0.5">{job.applicationsCount}</p>
                      </div>
                      <div>
                        <p className="text-xs text-[#4B5E50]">{t.confirmedWorkers}</p>
                        <p className="font-tabular text-2xl font-bold text-[#15803D] mt-0.5">{job.confirmedCount}</p>
                      </div>
                      <div>
                        <p className="text-xs text-[#4B5E50]">{t.remainingSlots}</p>
                        <p className="font-tabular text-2xl font-bold text-[#14532D] mt-0.5">
                          {job.remainingVacancies}
                        </p>
                      </div>
                    </div>

                    {/* Applicants List */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-bold text-[#111C14] flex items-center gap-2">
                        <Users className="w-4 h-4 text-[#15803D]" />
                        <span>
                          {t.applicantsHeading} ({job.applicants.length})
                        </span>
                      </h4>

                      {job.applicants.length === 0 ? (
                        <p className="text-sm text-[#4B5E50] py-2">{t.noApplicantsYet}</p>
                      ) : (
                        <div className="divide-y divide-[#14532D]/10">
                          {job.applicants.map((applicant) => (
                            <div
                              key={applicant.applicationId}
                              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div className="space-y-0.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-base font-bold text-[#111C14]">{applicant.realName}</span>
                                  <span className="text-xs text-[#4B5E50]">@{applicant.username}</span>
                                  <span className="text-xs text-[#4B5E50]">· {applicant.city}</span>
                                </div>
                                <p className="text-xs text-[#4B5E50] font-tabular">
                                  {t.appliedOn}: {applicant.appliedAt.slice(0, 10)} · {applicant.mobile}
                                </p>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                {applicant.status === 'pending' ? (
                                  <>
                                    <button
                                      type="button"
                                      disabled={
                                        decidingAppId === applicant.applicationId || job.remainingVacancies <= 0
                                      }
                                      onClick={() => handleApplicantDecision(applicant.applicationId, 'accepted')}
                                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#166534] disabled:opacity-40 text-white text-sm font-semibold min-h-[44px] cursor-pointer"
                                    >
                                      <Check className="w-4 h-4" />
                                      <span>{t.acceptBtn}</span>
                                    </button>
                                    <button
                                      type="button"
                                      disabled={decidingAppId === applicant.applicationId}
                                      onClick={() => handleApplicantDecision(applicant.applicationId, 'rejected')}
                                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#DC2626]/30 bg-white hover:bg-[#FEF2F2] disabled:opacity-40 text-[#991B1B] text-sm font-semibold min-h-[44px] cursor-pointer"
                                    >
                                      <X className="w-4 h-4" />
                                      <span>{t.rejectBtn}</span>
                                    </button>
                                  </>
                                ) : (
                                  <span
                                    className={`px-3.5 py-2 rounded-xl text-sm font-bold min-h-[40px] inline-flex items-center ${
                                      applicant.status === 'accepted'
                                        ? 'bg-[#DCFCE7] text-[#14532D]'
                                        : 'bg-[#FEE2E2] text-[#991B1B]'
                                    }`}
                                  >
                                    {t.statuses[applicant.status]}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      ) : null}

      {activeTab === 'notifications' ? (
        <NotificationsPanel
          notifications={notifications}
          language={language}
          onMarkRead={handleMarkRead}
          onMarkAllRead={handleMarkAllRead}
        />
      ) : null}

      {activeTab === 'settings' ? (
        <SettingsPanel user={user} language={language} onAccountDeleted={onAccountDeleted} />
      ) : null}
    </main>
  );
}
