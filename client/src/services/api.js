const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

class ApiError extends Error {
  constructor(message, status, field) {
    super(message);
    this.status = status;
    this.field = field;
  }
}

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include', 
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });

  const isJson = res.headers.get('content-type')?.includes('application/json');
  const body = isJson ? await res.json().catch(() => ({})) : null;

  if (!res.ok) {
    throw new ApiError(body?.error || `Request failed (${res.status})`, res.status, body?.field);
  }

  return body;
}

export const getPublicConfig = () => request('/api/config');

export const postEstimate = (payload) =>
  request('/api/estimate', { method: 'POST', body: JSON.stringify(payload) });

export const login = (username, password) =>
  request('/api/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) });

export const logout = () => request('/api/auth/logout', { method: 'POST' });

export const getMe = () => request('/api/auth/me');

export const getAdminConfig = () => request('/api/admin/config');

export const putAdminConfig = (payload) =>
  request('/api/admin/config', { method: 'PUT', body: JSON.stringify(payload) });

export const getAdminLeads = () => request('/api/admin/leads');

export { ApiError };
