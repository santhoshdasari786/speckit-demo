/**
 * Safe logger that prevents leakage of sensitive information (PAT, tokens, etc)
 */

const SENSITIVE_PATTERNS = [
  /ghp_[a-zA-Z0-9_]{36}/g, // GitHub Personal Access Token
  /token[=:]\\s*['"]?[a-zA-Z0-9_-]{20,}['"]?/gi, // Generic tokens
  /password[=:]\\s*['"]?[^'"]{8,}['"]?/gi, // Passwords
  /secret[=:]\\s*['"]?[^'"]{8,}['"]?/gi, // Secrets
  /authorization[=:]\\s*['"]?(Bearer\\s+)?[a-zA-Z0-9_-]{20,}['"]?/gi, // Auth headers
];

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogEntry {
  level: LogLevel;
  timestamp: string;
  message: string;
  context?: Record<string, unknown>;
}

/**
 * Sanitizes sensitive information from log messages
 */
function sanitizeMessage(message: string): string {
  let sanitized = message;
  SENSITIVE_PATTERNS.forEach((pattern) => {
    sanitized = sanitized.replace(pattern, '[REDACTED]');
  });
  return sanitized;
}

/**
 * Sanitizes sensitive information from context objects
 */
function sanitizeContext(context: Record<string, unknown>): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(context)) {
    // Skip sensitive keys
    if (
      key.toLowerCase().includes('token') ||
      key.toLowerCase().includes('secret') ||
      key.toLowerCase().includes('password') ||
      key.toLowerCase().includes('pat')
    ) {
      sanitized[key] = '[REDACTED]';
      continue;
    }

    // Sanitize string values
    if (typeof value === 'string') {
      sanitized[key] = sanitizeMessage(value);
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeContext(value as Record<string, unknown>);
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
}

/**
 * Backend logger service
 */
export class Logger {
  private minLevel: LogLevel = 'info';

  constructor(minLevel?: LogLevel) {
    if (minLevel) {
      this.minLevel = minLevel;
    }
  }

  private shouldLog(level: LogLevel): boolean {
    const levels: LogLevel[] = ['debug', 'info', 'warn', 'error'];
    return levels.indexOf(level) >= levels.indexOf(this.minLevel);
  }

  private createEntry(level: LogLevel, message: string, context?: Record<string, unknown>): LogEntry {
    return {
      level,
      timestamp: new Date().toISOString(),
      message: sanitizeMessage(message),
      ...(context && { context: sanitizeContext(context) }),
    };
  }

  debug(message: string, context?: Record<string, unknown>): void {
    if (this.shouldLog('debug')) {
      const entry = this.createEntry('debug', message, context);
      console.debug(JSON.stringify(entry));
    }
  }

  info(message: string, context?: Record<string, unknown>): void {
    if (this.shouldLog('info')) {
      const entry = this.createEntry('info', message, context);
      console.info(JSON.stringify(entry));
    }
  }

  warn(message: string, context?: Record<string, unknown>): void {
    if (this.shouldLog('warn')) {
      const entry = this.createEntry('warn', message, context);
      console.warn(JSON.stringify(entry));
    }
  }

  error(message: string, error?: Error, context?: Record<string, unknown>): void {
    if (this.shouldLog('error')) {
      const entry = this.createEntry('error', message, {
        ...context,
        ...(error && {
          errorName: error.name,
          errorMessage: sanitizeMessage(error.message),
          stack: error.stack,
        }),
      });
      console.error(JSON.stringify(entry));
    }
  }
}

// Global logger instance
export const logger = new Logger(process.env.LOG_LEVEL as LogLevel);
