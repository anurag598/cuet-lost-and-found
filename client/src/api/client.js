import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  withCredentials: true,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

/**
 * Unwraps the server's success envelope so callers get `data` directly, and
 * turns the failure envelope into an Error carrying the same fields.
 * Phase 1 adds the silent access-token refresh to this interceptor.
 */
api.interceptors.response.use(
  (response) => response.data?.data ?? response.data,
  (error) => {
    const envelope = error.response?.data;

    const normalized = new Error(
      envelope?.message ||
        (error.code === 'ECONNABORTED'
          ? 'The server took too long to respond.'
          : 'Cannot reach the server. Is it running?')
    );
    normalized.code = envelope?.code ?? error.code ?? 'NETWORK_ERROR';
    normalized.status = error.response?.status ?? 0;
    normalized.errors = envelope?.errors ?? [];

    return Promise.reject(normalized);
  }
);

export default api;
