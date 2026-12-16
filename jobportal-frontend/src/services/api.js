const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '');

const TOKEN_STORAGE_KEY = 'jobportal_jwt_token';
const USER_STORAGE_KEY = 'jobportal_auth_user';

export function getStoredToken() {
  return (
    localStorage.getItem(TOKEN_STORAGE_KEY) ||
    sessionStorage.getItem(TOKEN_STORAGE_KEY) ||
    null
  );
}

export function setStoredAuth(token, user, remember = true) {
  const target = remember ? localStorage : sessionStorage;
  const other = remember ? sessionStorage : localStorage;
  other.removeItem(TOKEN_STORAGE_KEY);
  other.removeItem(USER_STORAGE_KEY);
  if (token) {
    target.setItem(TOKEN_STORAGE_KEY, token);
  }
  if (user) {
    target.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  }
}

export function getStoredUser() {
  const raw =
    localStorage.getItem(USER_STORAGE_KEY) ||
    sessionStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearStoredAuth() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
  sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  sessionStorage.removeItem(USER_STORAGE_KEY);
}

/**
 * Core fetch wrapper attaching JWT Authorization header and detecting offline backend.
 */
async function request(endpoint, options = {}) {
  const token = getStoredToken();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs || 5000);

  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
    clearTimeout(timeout);

    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json')
      ? await response.json()
      : await response.text();

    if (!response.ok) {
      const error = new Error(data?.message || `API Error (${response.status})`);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return { ok: true, status: response.status, isLive: true, data };
  } catch (err) {
    clearTimeout(timeout);
    const isNetworkOrOffline =
      err.name === 'AbortError' ||
      err instanceof TypeError ||
      err.message?.includes('Failed to fetch') ||
      err.message?.includes('NetworkError');

    if (isNetworkOrOffline) {
      const offlineError = new Error('BACKEND_OFFLINE');
      offlineError.isOffline = true;
      throw offlineError;
    }
    throw err;
  }
}

/**
 * REST API client mapped to the Node.js/Express MySQL backend routes.
 */
export const api = {
  baseUrl: API_BASE_URL,

  // MySQL Health Check -> GET /api/db-test
  dbTest: () => request('/db-test'),
  health: () => request('/db-test'),

  // Auth -> POST /api/auth/login, POST /api/auth/register
  auth: {
    register: (payload) =>
      request('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    login: ({ identifier, email, username, password }) =>
      request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: email || identifier,
          username: username || identifier,
          password,
        }),
      }),
    changePassword: (payload) =>
      request('/auth/change-password', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    forgotPassword: (payload) =>
      request('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  },

  // Public Jobs & Categories -> GET /api/jobs, GET /api/jobs/categories
  jobs: {
    list: (params = {}) => {
      const clean = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
      );
      const qs = new URLSearchParams(clean).toString();
      return request(`/jobs${qs ? `?${qs}` : ''}`);
    },
    categories: () => request('/jobs/categories'),
  },

  // Job Seeker Routes -> /api/seeker/*
  seeker: {
    overview: (userId = 1) =>
      request(`/seeker/overview?user_id=${encodeURIComponent(userId)}`),
    apply: (payload) =>
      request('/seeker/applications', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    saveJob: (payload) =>
      request('/seeker/saved-jobs', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    removeSavedJob: (savedJobId) =>
      request(`/seeker/saved-jobs/${savedJobId}`, {
        method: 'DELETE',
      }),
    addResume: (payload) =>
      request('/seeker/resumes', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    uploadResume: (formData) =>
      request('/seeker/resumes/upload', {
        method: 'POST',
        body: formData,
        timeoutMs: 15000,
      }),
    deleteResume: (resumeId) =>
      request(`/seeker/resumes/${resumeId}`, {
        method: 'DELETE',
      }),
    addSkill: (payload) =>
      request('/seeker/skills', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    deleteSkill: (skillId) =>
      request(`/seeker/skills/${skillId}`, {
        method: 'DELETE',
      }),
    respondOffer: (offerId, offerStatus) =>
      request(`/seeker/offers/${offerId}`, {
        method: 'PATCH',
        body: JSON.stringify({ offer_status: offerStatus }),
      }),
    submitAssessment: (assessmentId, payload) =>
      request(`/seeker/assessments/${assessmentId}/submit`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    markAllNotificationsRead: (userId = 1) =>
      request('/seeker/notifications/read-all', {
        method: 'PATCH',
        body: JSON.stringify({ user_id: userId }),
      }),
  },

  // Convenience alias for multipart resume upload
  uploadResume: (formData) =>
    request('/seeker/resumes/upload', {
      method: 'POST',
      body: formData,
      timeoutMs: 15000,
    }),

  // Recruiter Routes -> /api/recruiter/*
  recruiter: {
    overview: (params = {}) => {
      const opts =
        typeof params === 'number' || typeof params === 'string'
          ? { recruiterId: params }
          : params || {};
      const qs = opts.userId
        ? `user_id=${encodeURIComponent(opts.userId)}`
        : `recruiter_id=${encodeURIComponent(opts.recruiterId || 1)}`;
      return request(`/recruiter/overview?${qs}`);
    },
    createJob: (payload) =>
      request('/recruiter/jobs', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    deleteJob: (jobId) =>
      request(`/recruiter/jobs/${jobId}`, {
        method: 'DELETE',
      }),
    updateApplication: (applicationId, payload) =>
      request(`/recruiter/applications/${applicationId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    scheduleInterview: (payload) =>
      request('/recruiter/interviews', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    sendOffer: (payload) =>
      request('/recruiter/offers', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    updateCompany: (companyId, payload) =>
      request(`/recruiter/company/${companyId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
  },
};

export default api;
