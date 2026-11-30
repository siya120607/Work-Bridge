export type UserRole = 'worker' | 'employer';
export type SupportedLanguage = 'en' | 'hi' | 'kn';
export type ApplicationStatus = 'pending' | 'accepted' | 'rejected';

export type JobCategory =
  | 'agriculture'
  | 'construction'
  | 'shop_helper'
  | 'loading_transport'
  | 'cleaning_maintenance'
  | 'general_labour';

export interface User {
  id: number;
  realName: string;
  username: string;
  mobile: string;
  city: string;
  role: UserRole;
  preferredLanguage: SupportedLanguage;
  isVerified: boolean;
  createdAt: string;
}

export interface JobListing {
  id: number;
  employerId: number;
  employerName: string;
  employerUsername: string;
  title: string;
  category: JobCategory;
  description: string;
  location: string;
  workerCount: number;
  confirmedCount: number;
  remainingVacancies: number;
  wage: number;
  workDate: string;
  startTime: string;
  endTime: string;
  status: 'open' | 'filled' | 'closed';
  createdAt: string;
  myApplicationStatus: ApplicationStatus | null;
  myApplicationId: number | null;
}

export interface JobApplicant {
  applicationId: number;
  jobId: number;
  workerId: number;
  status: ApplicationStatus;
  appliedAt: string;
  realName: string;
  username: string;
  mobile: string;
  city: string;
}

export interface EmployerJob extends JobListing {
  applicationsCount: number;
  applicants: JobApplicant[];
}

export interface WorkerApplication {
  id: number;
  jobId: number;
  status: ApplicationStatus;
  appliedAt: string;
  updatedAt: string;
  title: string;
  category: JobCategory;
  description: string;
  location: string;
  wage: number;
  workDate: string;
  startTime: string;
  endTime: string;
  workerCount: number;
  confirmedCount: number;
  remainingVacancies: number;
  jobStatus: string;
  employerName: string;
  employerMobile?: string;
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  type: 'application_received' | 'application_accepted' | 'application_rejected' | 'job_posted' | 'system';
  isRead: boolean;
  relatedJobId: number | null;
  createdAt: string;
}

export interface ExtractedJobFields {
  title: string;
  category: JobCategory;
  description: string;
  workerCount: number | null;
  location: string | null;
  workDate: string | null;
  wage: number | null;
  startTime: string;
  endTime: string;
  missingFields: string[];
  extractionSource: 'gemini' | 'rule_based';
}

export interface ExtractedSearchFilters {
  location: string;
  category: JobCategory | '';
  keywords: string[];
  availability: 'today' | 'tomorrow' | 'this_week' | 'any';
  minWage: number | null;
  extractionSource: 'gemini' | 'rule_based';
}

export interface OtpDispatchInfo {
  delivered: boolean;
  mode: 'demo' | 'sms';
  providerName: string;
  notice: string;
  demoCode?: string;
  expiresAt: string;
  maxAttempts: number;
}
