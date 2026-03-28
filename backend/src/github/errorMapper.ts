import { ApiError } from '../utils/apiError.js';

export interface MappedError {
  code: string;
  statusCode: number;
  message: string;
  retryable: boolean;
}

/**
 * Maps GitHub API errors to standardized error codes and messages
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapGitHubError(error: unknown): MappedError {
  if (error instanceof Error) {
    const statusCode = ((error as unknown) as Record<string, unknown>)
      .statusCode as number | undefined;
    const errorCode = ((error as unknown) as Record<string, unknown>)
      .code as string | undefined;

    // HTTP Status Code Mapping
    if (statusCode === 401) {
      return {
        code: 'AUTH_FAILED',
        statusCode: 401,
        message: 'GitHub authentication failed. Please verify your access token.',
        retryable: false,
      };
    }

    if (statusCode === 403) {
      return {
        code: 'ACCESS_DENIED',
        statusCode: 403,
        message: 'Repository access denied. Check token permissions.',
        retryable: false,
      };
    }

    if (statusCode === 404) {
      return {
        code: 'NOT_FOUND',
        statusCode: 404,
        message: 'Repository or content not found.',
        retryable: false,
      };
    }

    if (statusCode === 429) {
      return {
        code: 'RATE_LIMITED',
        statusCode: 429,
        message: 'GitHub API rate limit exceeded. Please try again later.',
        retryable: true,
      };
    }

    if (statusCode && statusCode >= 500) {
      return {
        code: 'GITHUB_ERROR',
        statusCode,
        message: 'GitHub service temporarily unavailable. Please try again.',
        retryable: true,
      };
    }

    // Network Error Code Mapping
    if (errorCode === 'ECONNREFUSED') {
      return {
        code: 'CONNECTION_ERROR',
        statusCode: 0,
        message: 'Cannot connect to GitHub. Check your network connection.',
        retryable: true,
      };
    }

    if (errorCode === 'ETIMEDOUT' || errorCode === 'ECONNRESET') {
      return {
        code: 'TIMEOUT_ERROR',
        statusCode: 0,
        message: 'Request to GitHub timed out. Please try again.',
        retryable: true,
      };
    }

    return {
      code: 'UNKNOWN_ERROR',
      statusCode: statusCode || 500,
      message: `GitHub API error: ${error.message}`,
      retryable: false,
    };
  }

  return {
    code: 'UNKNOWN_ERROR',
    statusCode: 500,
    message: 'An unexpected error occurred.',
    retryable: false,
  };
}

/**
 * Determines if an error should trigger a retry
 */
export function isRetryableError(error: unknown): boolean {
  if (error instanceof Error) {
    const statusCode = ((error as unknown) as Record<string, unknown>)
      .statusCode as number | undefined;
    const errorCode = ((error as unknown) as Record<string, unknown>)
      .code as string | undefined;

    // Retryable HTTP status codes
    if (statusCode === 429 || (statusCode && statusCode >= 500)) {
      return true;
    }

    // Retryable network error codes
    if (
      errorCode === 'ETIMEDOUT' ||
      errorCode === 'ECONNRESET' ||
      errorCode === 'ECONNREFUSED'
    ) {
      return true;
    }

    // Non-retryable authentication/authorization errors
    if (statusCode === 401 || statusCode === 403 || statusCode === 404) {
      return false;
    }
  }

  return false;
}

/**
 * Throws an ApiError based on the mapped GitHub error
 */
export function throwMappedGitHubError(error: unknown): never {
  const mapped = mapGitHubError(error);
  throw new ApiError(mapped.message, mapped.statusCode, mapped.code);
}
