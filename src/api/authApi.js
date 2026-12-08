import { API_URL } from '../config.js';

async function authRequest(path, options = {}) {
  const response = await fetch(`${API_URL}/auth${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || 'Ошибка авторизации');
  }

  if (response.status === 204) return null;
  return response.json();
}

export const registerRequest = (data) =>
  authRequest('/register', {
    method: 'POST',
    body: JSON.stringify(data)
  });

export const loginRequest = (data) =>
  authRequest('/login', {
    method: 'POST',
    body: JSON.stringify(data)
  });

export const getCurrentUser = () => authRequest('/me');

export const logoutRequest = () =>
  authRequest('/logout', { method: 'POST' });
