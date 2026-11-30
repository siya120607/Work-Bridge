import type {
  ApplicationStatus,
  EmployerJob,
  ExtractedJobFields,
  ExtractedSearchFilters,
  JobCategory,
  JobListing,
  NotificationItem,
  OtpDispatchInfo,
  SupportedLanguage,
  User,
  UserRole,
  WorkerApplication,
} from '../types';

let inMemoryAuthToken: string | null = null;
let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

export function clearInMemoryAuthToken(): void {
  inMemoryAuthToken = null;
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('X-Requested-With', 'WorkBridge');
  if (inMemoryAuthToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${inMemoryAuthToken}`);
  }
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(url, {
    ...options,
    credentials: 'include',
    headers,
  });

  const data = (await res.json().catch(() => ({}))) as T & {
    error?: string;
    requiresOtp?: boolean;
    username?: string;
    mobile?: string;
    otp?: OtpDispatchInfo;
    token?: string;
  };

  if (!res.ok) {
    if (res.status === 401 && url !== '/api/auth/me' && url !== '/api/auth/login' && url !== '/api/auth/account') {
      inMemoryAuthToken = null;
      unauthorizedHandler?.();
    }
    const err = new Error(data.error || `Request failed (${res.status})`) as Error & {
      status?: number;
      payload?: unknown;
    };
    err.status = res.status;
    err.payload = data;
    throw err;
  }

  return data;
}

export const api = {
  auth: {
    me: () => request<{ user: User }>('/api/auth/me'),
    register: (body: {
      realName: string;
      username: string;
      mobile: string;
      city: string;
      role: UserRole;
      password: string;
      confirmPassword: string;
      preferredLanguage: SupportedLanguage;
    }) =>
      request<{
        requiresOtp: boolean;
        username: string;
        mobile: string;
        otp: OtpDispatchInfo;
      }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    verifyOtp: async (body: { username: string; code: string }) => {
      const res = await request<{ user: User; token?: string }>('/api/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify(body),
      });
      if (res.token) {
        inMemoryAuthToken = res.token;
      }
      return res;
    },
    resendOtp: (body: { username: string }) =>
      request<{ username: string; mobile: string; otp: OtpDispatchInfo }>('/api/auth/resend-otp', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    login: async (body: { username: string; password: string }) => {
      const res = await request<{ user: User; token?: string }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(body),
      });
      if (res.token) {
        inMemoryAuthToken = res.token;
      }
      return res;
    },
    logout: async () => {
      try {
        return await request<{ success: boolean }>('/api/auth/logout', {
          method: 'POST',
        });
      } finally {
        inMemoryAuthToken = null;
      }
    },
    setLanguage: (preferredLanguage: SupportedLanguage) =>
      request<{ user: User }>('/api/auth/language', {
        method: 'PATCH',
        body: JSON.stringify({ preferredLanguage }),
      }),
    deleteAccount: async (body: { password: string; confirmationText: string }) => {
      const res = await request<{ success: boolean; message: string }>('/api/auth/account', {
        method: 'DELETE',
        body: JSON.stringify(body),
      });
      inMemoryAuthToken = null;
      return res;
    },
  },
  voice: {
    extractJob: (transcript: string, language: SupportedLanguage) =>
      request<{ extracted: ExtractedJobFields }>('/api/voice/extract-job', {
        method: 'POST',
        body: JSON.stringify({ transcript, language }),
      }),
    extractSearch: (transcript: string, language: SupportedLanguage) =>
      request<{ filters: ExtractedSearchFilters }>('/api/voice/extract-search', {
        method: 'POST',
        body: JSON.stringify({ transcript, language }),
      }),
  },
  jobs: {
    list: (params: {
      location?: string;
      category?: string;
      q?: string;
      availability?: string;
      minWage?: number | null;
    }) => {
      const qs = new URLSearchParams();
      if (params.location) qs.set('location', params.location);
      if (params.category) qs.set('category', params.category);
      if (params.q) qs.set('q', params.q);
      if (params.availability && params.availability !== 'any') qs.set('availability', params.availability);
      if (params.minWage && params.minWage > 0) qs.set('minWage', String(params.minWage));
      const suffix = qs.toString() ? `?${qs.toString()}` : '';
      return request<{ jobs: JobListing[] }>(`/api/jobs${suffix}`);
    },
    create: (body: {
      title: string;
      category: JobCategory;
      description: string;
      location: string;
      workerCount: number;
      wage: number;
      workDate: string;
      startTime: string;
      endTime: string;
    }) =>
      request<{ job: JobListing }>('/api/jobs', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    employerMine: () => request<{ jobs: EmployerJob[] }>('/api/jobs/employer/mine'),
    updateStatus: (jobId: number, status: 'open' | 'closed') =>
      request<{ success: boolean; status: string }>(`/api/jobs/${jobId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
  },
  applications: {
    apply: (jobId: number) =>
      request<{ application: { id: number; jobId: number; status: ApplicationStatus } }>('/api/applications', {
        method: 'POST',
        body: JSON.stringify({ jobId }),
      }),
    mine: () => request<{ applications: WorkerApplication[] }>('/api/applications/mine'),
    decide: (applicationId: number, status: 'accepted' | 'rejected') =>
      request<{
        success: boolean;
        status: ApplicationStatus;
        confirmedCount: number;
        remainingVacancies: number;
      }>(`/api/applications/${applicationId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
  },
  notifications: {
    list: () => request<{ notifications: NotificationItem[]; unreadCount: number }>('/api/notifications'),
    markRead: (id: number) =>
      request<{ success: boolean }>(`/api/notifications/${id}/read`, {
        method: 'PATCH',
      }),
    markAllRead: () =>
      request<{ success: boolean }>('/api/notifications/read-all', {
        method: 'PATCH',
      }),
  },
};
