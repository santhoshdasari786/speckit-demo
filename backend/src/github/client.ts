import { readEnvironment } from '../security/env.js';
import { ApiError } from '../utils/apiError.js';

const GITHUB_API_BASE_URL = 'https://api.github.com';
const RETRYABLE_STATUS_CODES = [429, 500, 502, 503, 504];

type GitHubRequestInit = {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  headers?: Record<string, string>;
  body?: string;
  retries?: number;
};

const delay = async (milliseconds: number): Promise<void> => {
  await new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
};

export const githubRequest = async <TResponse>(
  path: string,
  init: GitHubRequestInit = {},
): Promise<TResponse> => {
  const environment = readEnvironment();
  const maxRetries = init.retries ?? 2;

  let attempt = 0;
  while (attempt <= maxRetries) {
    const response = await fetch(`${GITHUB_API_BASE_URL}${path}`, {
      method: init.method ?? 'GET',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${environment.GITHUB_PAT}`,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(init.headers ?? {}),
      },
      body: init.body ?? null,
    });

    if (response.ok) {
      return (await response.json()) as TResponse;
    }

    if (RETRYABLE_STATUS_CODES.includes(response.status) && attempt < maxRetries) {
      attempt += 1;
      const backoff = 200 * 2 ** attempt;
      await delay(backoff);
      continue;
    }

    if (response.status === 401 || response.status === 403) {
      throw new ApiError('Unauthorized GitHub access.', 502, 'GITHUB_AUTH_FAILED');
    }

    throw new ApiError('Failed to fetch content from GitHub.', 502, 'GITHUB_REQUEST_FAILED', {
      statusCode: response.status,
      path,
    });
  }

  throw new ApiError('Failed to fetch content from GitHub.', 502, 'GITHUB_REQUEST_RETRY_EXHAUSTED');
};
