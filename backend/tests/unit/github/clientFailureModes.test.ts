/* eslint-disable @typescript-eslint/no-explicit-any */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
import { mapGitHubError, isRetryableError } from '../../../src/github/errorMapper.js';

describe('GitHub Error Mapping', () => {
  describe('mapGitHubError', () => {
    it('maps 401 Unauthorized to AUTH_FAILED', () => {
      const error = new Error('Invalid token');
      (error as any).statusCode = 401;

      const mapped = mapGitHubError(error);
      expect(mapped.code).toBe('AUTH_FAILED');
      expect(mapped.statusCode).toBe(401);
    });

    it('maps 403 Forbidden to ACCESS_DENIED', () => {
      const error = new Error('Repository not accessible');
      (error as any).statusCode = 403;

      const mapped = mapGitHubError(error);
      expect(mapped.code).toBe('ACCESS_DENIED');
      expect(mapped.statusCode).toBe(403);
    });

    it('maps 404 Not Found to NOT_FOUND', () => {
      const error = new Error('Repository not found');
      (error as any).statusCode = 404;

      const mapped = mapGitHubError(error);
      expect(mapped.code).toBe('NOT_FOUND');
      expect(mapped.statusCode).toBe(404);
    });

    it('maps 429 Too Many Requests to RATE_LIMITED', () => {
      const error = new Error('API rate limit exceeded');
      (error as any).statusCode = 429;

      const mapped = mapGitHubError(error);
      expect(mapped.code).toBe('RATE_LIMITED');
      expect(mapped.statusCode).toBe(429);
    });

    it('maps 500+ Server errors to GITHUB_ERROR', () => {
      const error = new Error('Internal Server Error');
      (error as any).statusCode = 500;

      const mapped = mapGitHubError(error);
      expect(mapped.code).toBe('GITHUB_ERROR');
      expect(mapped.statusCode).toBe(500);
    });

    it('maps network errors to CONNECTION_ERROR', () => {
      const error = new Error('ECONNREFUSED');
      (error as any).code = 'ECONNREFUSED';

      const mapped = mapGitHubError(error);
      expect(mapped.code).toBe('CONNECTION_ERROR');
    });

    it('includes user-friendly message in mapped error', () => {
      const error = new Error('Repository access denied');
      (error as any).statusCode = 403;

      const mapped = mapGitHubError(error);
      expect(mapped.message).toBeDefined();
      expect(mapped.message.length).toBeGreaterThan(0);
    });
  });

  describe('isRetryableError', () => {
    it('returns true for network timeout errors', () => {
      const error = new Error('ETIMEDOUT');
      (error as any).code = 'ETIMEDOUT';

      expect(isRetryableError(error)).toBe(true);
    });

    it('returns true for connection reset errors', () => {
      const error = new Error('ECONNRESET');
      (error as any).code = 'ECONNRESET';

      expect(isRetryableError(error)).toBe(true);
    });

    it('returns true for 429 Too Many Requests', () => {
      const error = new Error('Rate limited');
      (error as any).statusCode = 429;

      expect(isRetryableError(error)).toBe(true);
    });

    it('returns true for 5xx server errors', () => {
      const error = new Error('Service Unavailable');
      (error as any).statusCode = 503;

      expect(isRetryableError(error)).toBe(true);
    });

    it('returns false for 401 authentication errors', () => {
      const error = new Error('Unauthorized');
      (error as any).statusCode = 401;

      expect(isRetryableError(error)).toBe(false);
    });

    it('returns false for 403 permission errors', () => {
      const error = new Error('Forbidden');
      (error as any).statusCode = 403;

      expect(isRetryableError(error)).toBe(false);
    });

    it('returns false for 404 not found errors', () => {
      const error = new Error('Not found');
      (error as any).statusCode = 404;

      expect(isRetryableError(error)).toBe(false);
    });
  });
});
