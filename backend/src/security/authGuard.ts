import type { NextFunction, Request, Response } from 'express';
import { readEnvironment } from './env.js';

const parseBearerToken = (authorizationHeader?: string): string | null => {
  if (!authorizationHeader) {
    return null;
  }

  const [scheme, token] = authorizationHeader.trim().split(' ');
  if (scheme !== 'Bearer' || !token) {
    return null;
  }

  return token;
};

export const requireManagerRole = (
  request: Request,
  response: Response,
  next: NextFunction,
): void => {
  const environment = readEnvironment();

  if (!environment.MANAGER_BEARER_TOKEN) {
    response.status(503).json({
      error: {
        code: 'AUTH_NOT_CONFIGURED',
        message: 'Manager authentication is not configured.',
      },
    });
    return;
  }

  const token = parseBearerToken(request.header('authorization'));

  if (!token) {
    response.status(401).json({
      error: {
        code: 'AUTH_REQUIRED',
        message: 'Authorization token is required.',
      },
    });
    return;
  }

  if (token !== environment.MANAGER_BEARER_TOKEN) {
    response.status(403).json({
      error: {
        code: 'FORBIDDEN',
        message: 'Insufficient permissions.',
      },
    });
    return;
  }

  next();
};

// Alias for consistency with middleware naming conventions
export const authGuard = (): ((
  request: Request,
  response: Response,
  next: NextFunction,
) => void) => requireManagerRole;

