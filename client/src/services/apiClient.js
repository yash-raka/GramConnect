/**
 * ============================================================================
 * FILE: client/src/services/apiClient.js
 * PURPOSE: Configures the shared Axios client with automatic JWT Bearer token
 *          injection via request interceptors and media URL resolution.
 * ============================================================================
 */

import axios from 'axios';

export const BACKEND_BASE_URL =
  import.meta.env.VITE_API_BASE_URL !== undefined
    ? import.meta.env.VITE_API_BASE_URL
    : import.meta.env.PROD
    ? ''
    : 'http://localhost:5000';

const apiClient = axios.create({
  baseURL: `${BACKEND_BASE_URL}/api`,
  timeout: 15000,
});

// Automatically attach JWT token from localStorage to every outgoing request
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('gramconnect_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * resolveMediaUrl - Converts relative '/uploads/...' paths to full backend URLs
 *                   while keeping full 'https://' AWS S3 URLs intact.
 */
export function resolveMediaUrl(pathOrUrl) {
  if (!pathOrUrl) return null;
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    return pathOrUrl;
  }
  return `${BACKEND_BASE_URL}${pathOrUrl}`;
}

export default apiClient;
