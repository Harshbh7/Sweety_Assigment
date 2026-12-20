const API_BASE = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  constructor(message, status, errors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new ApiError('Unable to reach the server. Please check that the API is running.', 0);
  }

  const contentType = response.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    throw new ApiError(
      body?.message || 'Request failed.',
      response.status,
      body?.errors || {}
    );
  }

  return body;
}

export const api = {
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),

  getReports: (dateISO) =>
    request(`/reports?date=${encodeURIComponent(dateISO)}`),

  listReadings: ({ page = 1, limit = 20, date, startDate, endDate } = {}) => {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    if (date) params.set('date', date);
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    return request(`/readings?${params.toString()}`);
  },

  createReading: (payload) =>
    request('/readings', { method: 'POST', body: JSON.stringify(payload) }),

  updateReading: (id, payload) =>
    request(`/readings/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),

  deleteReading: (id) =>
    request(`/readings/${id}`, { method: 'DELETE' }),
};
