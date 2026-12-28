/**
 * ============================================================================
 * FILE: client/src/services/authService.js
 * PURPOSE: API calls for Citizen/Admin login, Citizen registration, session
 *          verification (/auth/me), and Admin directory listing.
 * ============================================================================
 */

import apiClient from './apiClient.js';

export async function loginUser({ identifier, password, expectedRole }) {
  const response = await apiClient.post('/auth/login', {
    identifier,
    password,
    expectedRole,
  });
  return response.data;
}

export async function registerCitizen(payload) {
  const response = await apiClient.post('/auth/register', payload);
  return response.data;
}

export async function fetchCurrentUser() {
  const response = await apiClient.get('/auth/me');
  return response.data.user;
}

export async function fetchUserDirectory() {
  const response = await apiClient.get('/auth/users');
  return response.data;
}
