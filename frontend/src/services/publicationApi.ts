/**
 * Frontend API client for publication state management
 * All endpoints require valid bearer token via localStorage
 */

import { API_ENDPOINTS } from './config.js';

export interface UpdatePostStateRequest {
  state: 'draft' | 'unpublished' | 'published';
  reason?: string;
}

export interface UpdatePostStateResponse {
  post: {
    slug: string;
    state: 'draft' | 'unpublished' | 'published';
    updatedAt: string;
  };
  event: {
    id: string;
    timestamp: string;
    actor: string;
    description: string;
  };
}

export interface SyncResponse {
  success: boolean;
  message: string;
  syncedAt: string;
}

export interface ManagerPostsResponse {
  items: unknown[];
  total: number;
}

/**
 * Gets manager bearer token from localStorage
 */
function getManagerToken(): string | null {
  return typeof window !== 'undefined' ? localStorage.getItem('MANAGER_BEARER_TOKEN') : null;
}

/**
 * Helper to parse JSON responses safely
 */
async function parseResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type');
  if (!contentType?.includes('application/json')) {
    throw new Error(`Expected JSON response, got ${contentType}`);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data = await response.json() as any;

  if (!response.ok) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const error = new Error(data.message || `HTTP ${response.status}`) as any;
    error.status = response.status;
    throw error;
  }

  return data;
}

/**
 * PATCH /api/posts/{slug}/state
 * Update post publication state (manager only)
 * Requires: Bearer token in Authorization header
 */
export async function updatePostState(
  slug: string,
  request: UpdatePostStateRequest,
): Promise<UpdatePostStateResponse> {
  const token = getManagerToken();
  if (!token) {
    throw new Error('Manager authentication required. Please log in.');
  }

  const response = await fetch(`${API_ENDPOINTS.POSTS}/${encodeURIComponent(slug)}/state`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    body: JSON.stringify({
      state: request.state,
      reason: request.reason,
    }),
  });

  return parseResponse<UpdatePostStateResponse>(response);
}

/**
 * Sync content from GitHub repository
 * Triggers a refresh of posts from the configured GitHub repo
 * Requires: Bearer token in Authorization header
 */
export async function triggerSync(): Promise<SyncResponse> {
  const token = getManagerToken();
  if (!token) {
    throw new Error('Manager authentication required. Please log in.');
  }

  const response = await fetch(API_ENDPOINTS.SYNC, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
  });

  return parseResponse<SyncResponse>(response);
}

/**
 * Get all posts including unpublished (manager view)
 */
export async function getManagerPosts(
  state?: 'draft' | 'unpublished' | 'published',
): Promise<ManagerPostsResponse> {
  const token = getManagerToken();
  if (!token) {
    throw new Error('Manager authentication required. Please log in.');
  }

  const url = new URL(API_ENDPOINTS.POSTS);
  url.searchParams.set('showAll', 'true');
  if (state) {
    url.searchParams.set('state', state);
  }

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
  });

  return parseResponse<ManagerPostsResponse>(response);
}
