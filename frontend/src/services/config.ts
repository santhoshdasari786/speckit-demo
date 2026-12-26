/**
 * API Configuration
 * Determines the backend API base URL based on the environment
 */

export const API_BASE_URL =
  typeof window !== 'undefined' && window.location.hostname === 'localhost'
    ? 'http://localhost:8000'
    : `${window.location.protocol}//${window.location.host}`;

export const API_ENDPOINTS = {
  POSTS: `${API_BASE_URL}/api/posts`,
  HEALTH: `${API_BASE_URL}/api/health`,
  READY: `${API_BASE_URL}/api/ready`,
  LIVE: `${API_BASE_URL}/api/live`,
  SYNC: `${API_BASE_URL}/api/sync`,
};
