import { useCallback, useEffect, useState } from 'react';
import { Briefcase, CheckCircle2, MapPin, Calendar, Clock, Users, IndianRupee, Search } from 'lucide-react';
import type {
  JobCategory,
  JobListing,
  NotificationItem,
  SupportedLanguage,
  User,
  WorkerApplication,
} from '../types';
import { formatJobSpeechSummary, TRANSLATIONS } from '../i18n/translations';
import { api } from '../services/api';
import type { ActiveTab } from './TopNav';
import { VoiceMicHub } from './VoiceMicHub';
import { SpeakButton } from './SpeakButton';
import { NotificationsPanel } from './NotificationsPanel';
import { SettingsPanel } from './SettingsPanel';

interface WorkerDashboardProps {
  user: User;
  language: SupportedLanguage;
  activeTab: ActiveTab;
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

export function WorkerDashboard({
  user,
  language,
  activeTab,
  notifications,
  onRefreshNotifications,
  onAccountDeleted,
}: WorkerDashboardProps) {
  const t = TRANSLATIONS[language];

  const [transcript, setTranscript] = useState('');
  const [extracting, setExtracting] = useState(false);

  // Active search filters
  const [locationFilter, setLocationFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<JobCategory | ''>('');
  const [availabilityFilter, setAvailabilityFilter] = useState<'any' | 'today' | 'tomorrow' | 'this_week'>('any');
  const [keywordFilter, setKeywordFilter] = useState('');

  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [applyingJobId, setApplyingJobId] = useState<number | null>(null);
  const [applications, setApplications] = useState<WorkerApplication[]>([]);
  const [loadingApps, setLoadingApps] = useState(true);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const loadJobs = useCallback(async () => {
    setLoadingJobs(true);
    setFeedbackError(null);
    try {
      const res = await api.jobs.list({
        location: locationFilter,
        category: categoryFilter,
        availability: availabilityFilter,
        q: keywordFilter,
      });
      setJobs(res.jobs);
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Could not load jobs.');
    } finally {
      setLoadingJobs(false);
    }
  }, [locationFilter, categoryFilter, availabilityFilter, keywordFilter]);

  const loadApplications = useCallback(async () => {
    setLoadingApps(true);
    try {
      const res = await api.applications.mine();
      setApplications(res.applications);
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Could not load applications.');
    } finally {
      setLoadingApps(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const handleVoiceSearchSubmit = async (speechLang: SupportedLanguage) => {
    if (!transcript.trim()) return;
    setExtracting(true);
    setFeedbackError(null);
    try {
      const { filters } = await api.voice.extractSearch(transcript, speechLang);
      setLocationFilter(filters.location || '');
      setCategoryFilter(filters.category || '');
      setAvailabilityFilter(filters.availability || 'any');
      setKeywordFilter(
        filters.location || filters.category ? '' : filters.keywords.join(' ') || transcript.trim()
      );
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Could not process voice search.');
    } finally {
      setExtracting(false);
    }
  };

  const handleClearFilters = () => {
    setTranscript('');
    setLocationFilter('');
    setCategoryFilter('');
    setAvailabilityFilter('any');
    setKeywordFilter('');
  };

  const handleApply = async (jobId: number) => {
    setApplyingJobId(jobId);
    setFeedbackError(null);
    try {
      await api.applications.apply(jobId);
      await Promise.all([loadJobs(), loadApplications(), onRefreshNotifications()]);
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Could not apply for job.');
    } finally {
      setApplyingJobId(null);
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

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 md:pb-12 space-y-8">
      {/* Greeting header */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111C14]">
            {t.welcomeGreeting}, {user.realName}
          </h1>
          <p className="text-sm sm:text-base text-[#3F5345] mt-1">
            {user.city} · {t.workerSubtitle}
          </p>
        </div>
        <SpeakButton text={`${t.welcomeGreeting} ${user.realName}. ${t.workerSubtitle}`} language={language} />
      </section>

      {feedbackError ? (
        <div role="alert" className="rounded-2xl bg-[#FEF2F2] border border-[#DC2626]/25 px-4 py-3 text-sm font-medium text-[#991B1B]">
          {feedbackError}
        </div>
      ) : null}

      {activeTab === 'primary' ? (
        <>
          <VoiceMicHub
            mode="worker"
            uiLanguage={language}
            transcript={transcript}
            onTranscriptChange={setTranscript}
            onSubmitTranscript={handleVoiceSearchSubmit}
            isProcessing={extracting}
          />

          {/* Filter & Available Jobs Section */}
          <section className="space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-bold text-[#111C14]">
                {t.availableJobs} <span className="font-tabular text-[#15803D]">({jobs.length})</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#4B5E50] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    placeholder={t.filterLocation}
                    aria-label={t.filterLocation}
                    className="w-full rounded-xl border border-[#14532D]/20 bg-white pl-9 pr-3 py-2 text-sm min-h-[44px] focus:outline-none focus:border-[#14532D]"
                  />
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as JobCategory | '')}
                  aria-label={t.fieldCategory}
                  className="rounded-xl border border-[#14532D]/20 bg-white px-3 py-2 text-sm min-h-[44px] focus:outline-none focus:border-[#14532D]"
                >
                  <option value="">{t.filterAllCategories}</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {t.categories[cat]}
                    </option>
                  ))}
                </select>

                <select
                  value={availabilityFilter}
                  onChange={(e) =>
                    setAvailabilityFilter(e.target.value as 'any' | 'today' | 'tomorrow' | 'this_week')
                  }
                  aria-label={t.filterAnyDate}
                  className="rounded-xl border border-[#14532D]/20 bg-white px-3 py-2 text-sm min-h-[44px] focus:outline-none focus:border-[#14532D]"
                >
                  <option value="any">{t.filterAnyDate}</option>
                  <option value="today">{t.filterToday}</option>
                  <option value="tomorrow">{t.filterTomorrow}</option>
                  <option value="this_week">{t.filterThisWeek}</option>
                </select>

                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="rounded-xl border border-[#14532D]/20 bg-[#F2EFE6] hover:bg-[#EAE6DA] px-4 py-2 text-sm font-semibold text-[#14532D] min-h-[44px] whitespace-nowrap cursor-pointer"
                >
                  {t.clearFilters}
                </button>
              </div>
            </div>

            {loadingJobs ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2].map((n) => (
                  <div key={n} className="h-56 rounded-2xl bg-white border border-[#14532D]/10 animate-pulse" />
                ))}
              </div>
            ) : jobs.length === 0 ? (
              <div className="rounded-3xl bg-white border border-[#14532D]/15 p-10 text-center">
                <Briefcase className="w-10 h-10 text-[#14532D]/35 mx-auto mb-3" />
                <p className="text-lg font-bold text-[#111C14]">{t.noJobsFound}</p>
                <p className="text-sm text-[#4B5E50] mt-1">{t.noJobsFoundHint}</p>
                {(locationFilter || categoryFilter || availabilityFilter !== 'any' || keywordFilter) ? (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="mt-4 px-5 py-2.5 rounded-xl bg-[#14532D] text-white text-sm font-semibold min-h-[44px] cursor-pointer"
                  >
                    {t.clearFilters}
                  </button>
                ) : null}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {jobs.map((job) => {
                  const categoryLabel = t.categories[job.category] || job.category;
                  const speechSummary = formatJobSpeechSummary(job, language);
                  const isFilled = job.remainingVacancies <= 0 || job.status !== 'open';
                  const hasApplied = job.myApplicationStatus !== null;

                  return (
                    <article
                      key={job.id}
                      className="rounded-2xl bg-white border border-[#14532D]/15 p-5 sm:p-6 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#15803D]">
                              {categoryLabel} · {t.postedBy}: {job.employerName}
                            </p>
                            <h3 className="font-display text-xl font-bold text-[#111C14] mt-0.5">{job.title}</h3>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="font-tabular text-xl font-bold text-[#14532D] inline-flex items-center">
                              <IndianRupee className="w-4 h-4" />
                              {job.wage}
                            </p>
                            <p className="text-xs text-[#4B5E50]">{t.perDay}</p>
                          </div>
                        </div>

                        <p className="text-sm text-[#2D4233] leading-relaxed">{job.description}</p>

                        <div className="grid grid-cols-2 gap-2.5 pt-2 text-sm text-[#2D4233] border-t border-[#14532D]/10">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-[#15803D] shrink-0" />
                            <span className="truncate font-medium">{job.location}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-[#15803D] shrink-0" />
                            <span className="font-tabular">{job.workDate}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-[#15803D] shrink-0" />
                            <span className="font-tabular">
                              {job.startTime} – {job.endTime}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4 text-[#15803D] shrink-0" />
                            <span className="font-tabular">
                              {job.confirmedCount}/{job.workerCount} {t.confirmedLabel} · {job.remainingVacancies}{' '}
                              {t.vacanciesLeft}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-[#14532D]/10">
                        <SpeakButton text={speechSummary} language={language} compact />

                        {hasApplied ? (
                          <span
                            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold min-h-[44px] ${
                              job.myApplicationStatus === 'accepted'
                                ? 'bg-[#DCFCE7] text-[#14532D]'
                                : job.myApplicationStatus === 'rejected'
                                  ? 'bg-[#FEE2E2] text-[#991B1B]'
                                  : 'bg-[#FEF3C7] text-[#92400E]'
                            }`}
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>
                              {job.myApplicationStatus === 'accepted'
                                ? t.applicationAccepted
                                : job.myApplicationStatus === 'rejected'
                                  ? t.applicationRejected
                                  : t.appliedPending}
                            </span>
                          </span>
                        ) : isFilled ? (
                          <span className="inline-flex items-center px-4 py-2.5 rounded-xl bg-[#F2EFE6] text-sm font-semibold text-[#5F7164] min-h-[44px]">
                            {t.jobFilled}
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={applyingJobId === job.id}
                            onClick={() => handleApply(job.id)}
                            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#166534] disabled:opacity-50 text-white text-sm font-semibold min-h-[44px] whitespace-nowrap cursor-pointer"
                          >
                            {applyingJobId === job.id ? t.applying : t.applyNow}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>
      ) : null}

      {activeTab === 'secondary' ? (
        <section className="rounded-3xl bg-white border border-[#14532D]/15 p-5 sm:p-7 space-y-5">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#14532D]/10">
            <h2 className="font-display text-2xl font-bold text-[#111C14]">
              {t.myApplicationsTitle} <span className="font-tabular text-[#15803D]">({applications.length})</span>
            </h2>
          </div>

          {loadingApps ? (
            <div className="h-40 rounded-2xl bg-[#FAF8F3] animate-pulse" />
          ) : applications.length === 0 ? (
            <div className="py-10 text-center">
              <Briefcase className="w-10 h-10 text-[#14532D]/35 mx-auto mb-3" />
              <p className="text-base font-bold text-[#111C14]">{t.noApplicationsYet}</p>
              <p className="text-sm text-[#4B5E50] mt-1">{t.noApplicationsHint}</p>
            </div>
          ) : (
            <div className="divide-y divide-[#14532D]/10">
              {applications.map((app) => {
                const statusLabel = t.statuses[app.status];
                const speechText = `${app.title} in ${app.location} on ${app.workDate}. Status: ${statusLabel}. Daily wage ${app.wage} rupees.`;
                return (
                  <div key={app.id} className="py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5E50]">
                        <span>{t.categories[app.category] || app.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{t.postedBy}: {app.employerName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-tabular">{t.appliedOn}: {app.appliedAt.slice(0, 10)}</span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-[#111C14]">{app.title}</h3>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-[#2D4233]">
                        <span>{app.location}</span>
                        <span className="font-tabular">{app.workDate}</span>
                        <span className="font-tabular">{app.startTime} – {app.endTime}</span>
                        <span className="font-tabular font-semibold text-[#14532D]">₹{app.wage} / {t.perDay}</span>
                      </div>
                      {app.status === 'accepted' && app.employerMobile ? (
                        <p className="text-sm font-semibold text-[#14532D] pt-1">
                          {t.employerContact}: <span className="font-tabular">{app.employerMobile}</span>
                        </p>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <SpeakButton text={speechText} language={language} compact />
                      <span
                        className={`px-4 py-2 rounded-xl text-sm font-bold min-h-[40px] inline-flex items-center ${
                          app.status === 'accepted'
                            ? 'bg-[#DCFCE7] text-[#14532D]'
                            : app.status === 'rejected'
                              ? 'bg-[#FEE2E2] text-[#991B1B]'
                              : 'bg-[#FEF3C7] text-[#92400E]'
                        }`}
                      >
                        {statusLabel}
                      </span>
                    </div>
                  </div>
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
