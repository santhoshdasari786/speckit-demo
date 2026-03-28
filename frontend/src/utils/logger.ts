/**
 * Safe logger for frontend that prevents leakage of sensitive information
 */

const SENSITIVE_PATTERNS = [
  /ghp_[a-zA-Z0-9_]{36}/g, // GitHub Personal Access Token
  /token[=:]\\s*['"]?[a-zA-Z0-9_-]{20,}['"]?/gi, // Generic tokens
  /password[=:]\\s*['"]?[^'"]{8,}['"]?/gi, // Passwords
  /secret[=:]\\s*['"]?[^'"]{8,}['"]?/gi, // Secrets
  /authorization[=:]\\s*['"]?(Bearer\\s+)?[a-zA-Z0-9_-]{20,}['"]?/gi, // Auth headers
];

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

/**
 * Sanitizes sensitive information from messages
 */
function sanitizeMessage(message: string): string {
  let sanitized = message;
  SENSITIVE_PATTERNS.forEach((pattern) => {
    sanitized = sanitized.replace(pattern, '[REDACTED]');
  });
  return sanitized;
}

/**
 * Sanitizes sensitive data from objects
 */
function sanitizeData(data: Record<string, unknown>): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(data)) {
    if (
      key.toLowerCase().includes('token') ||
      key.toLowerCase().includes('secret') ||
      key.toLowerCase().includes('password') ||
      key.toLowerCase().includes('pat')
    ) {
      sanitized[key] = '[REDACTED]';
      continue;
    }

    if (typeof value === 'string') {
      sanitized[key] = sanitizeMessage(value);
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeData(value as Record<string, unknown>);
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
}

/**
 * Frontend logger for safe client-side logging
 */
export class Logger {
  private isDevelopment = process.env.NODE_ENV === 'development';

  debug(message: string, data?: Record<string, unknown>): void {
    if (this.isDevelopment) {
      const sanitized = data ? sanitizeData(data) : undefined;
      console.debug(`[DEBUG] ${sanitizeMessage(message)}`, sanitized);
    }
  }

  info(message: string, data?: Record<string, unknown>): void {
    const sanitized = data ? sanitizeData(data) : undefined;
    console.info(`[INFO] ${sanitizeMessage(message)}`, sanitized);
  }

  warn(message: string, data?: Record<string, unknown>): void {
    const sanitized = data ? sanitizeData(data) : undefined;
    console.warn(`[WARN] ${sanitizeMessage(message)}`, sanitized);
  }

  error(message: string, error?: Error, data?: Record<string, unknown>): void {
    const sanitized = data ? sanitizeData(data) : undefined;
    const errorInfo = error
      ? {
          errorName: error.name,
          errorMessage: sanitizeMessage(error.message),
          ...(this.isDevelopment && { stack: error.stack }),
        }
      : undefined;

    console.error(`[ERROR] ${sanitizeMessage(message)}`, {
      ...sanitized,
      ...(errorInfo && { error: errorInfo }),
    });
  }

  /**
   * Log API calls (request/response) without exposing secrets
   */
  logApiCall(
    method: string,
    url: string,
    status?: number,
    duration?: number,
    error?: Error
  ): void {
    const message = `${method} ${url} ${status ? `(${status})` : ''} ${duration ? `${duration}ms` : ''}`;

    if (error) {
      this.error(message, error);
    } else if (status && status >= 500) {
      this.error(message);
    } else if (status && status >= 400) {
      this.warn(message);
    } else {
      this.info(message);
    }
  }
}

// Global logger instance
export const logger = new Logger();
