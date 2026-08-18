import api from './client.js';

export function fetchHealth() {
  return api.get('/health');
}

export function fetchMeta() {
  return api.get('/health/meta');
}
