import { Request, Response } from 'express';
import { ApiError } from '../../utils/apiError.js';

export interface HealthResponse {
  status: 'ok' | 'partial' | 'error';
  timestamp: string;
  uptime: number;
  services: {
    github: {
      available: boolean;
      message?: string;
    };
    database?: {
      available: boolean;
      message?: string;
    };
  };
  version?: string;
}

/**
 * Health check endpoint that returns service readiness
 */
export async function getHealthHandler(
  _req: Request,
  res: Response<HealthResponse | { error: string }>
): Promise<void> {
  try {
    const startTime = process.uptime();

    // Check GitHub API availability
    // For now, assume GitHub is available unless we have explicit errors
    const githubAvailable = true;

    const health: HealthResponse = {
      status: githubAvailable ? 'ok' : 'partial',
      timestamp: new Date().toISOString(),
      uptime: startTime,
      services: {
        github: {
          available: githubAvailable,
          ...(githubAvailable ? {} : { message: 'Unable to reach GitHub API' }),
        },
      },
      version: process.env.APP_VERSION || '1.0.0',
    };

    // Return appropriate status code
    const statusCode = githubAvailable ? 200 : 503;
    res.status(statusCode).json(health);
  } catch {
    const apiError = new ApiError(
      'Health check failed',
      500,
      'HEALTH_CHECK_FAILED'
    );
    res.status(apiError.statusCode).json({ error: apiError.message });
  }
}

/**
 * Detailed readiness check for orchestration systems (k8s, etc)
 */
export async function getReadinessHandler(
  _req: Request,
  res: Response<{ ready: boolean; checks: Record<string, boolean> }>
): Promise<void> {
  try {
    const checks = {
      github: true, // Would add actual GitHub connectivity check
      markdown_rendering: true, // Would test markdown processing
    };

    const ready = Object.values(checks).every((check) => check === true);

    res.status(ready ? 200 : 503).json({
      ready,
      checks,
    });
  } catch {
    res.status(503).json({
      ready: false,
      checks: {
        github: false,
      },
    });
  }
}

/**
 * Liveness check for orchestration systems
 */
export async function getLivenessHandler(
  req: Request,
  res: Response<{ alive: boolean }>
): Promise<void> {
  res.status(200).json({ alive: true });
}
