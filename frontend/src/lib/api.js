const apiBaseUrl = import.meta.env.VITE_API_URL || '/api';

export async function api(path, options = {}) {
  const response = await fetch(apiBaseUrl + path, {
    credentials: 'include',
    ...options,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const error = new Error(body.message || 'Request failed. Please try again.');
    error.status = response.status;
    throw error;
  }
  if (response.status === 204) return;
  return response.json();
}
export function postJson(path, data) {
  return api(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}
