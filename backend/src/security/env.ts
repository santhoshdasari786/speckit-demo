import { z } from 'zod';

const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(8080),
  GITHUB_OWNER: z.string().min(1),
  GITHUB_REPO: z.string().min(1),
  GITHUB_BRANCH: z.string().min(1).default('main'),
  GITHUB_CONTENT_PATH: z.string().min(1),
  GITHUB_ASSETS_PATH: z.string().min(1).optional(),
  GITHUB_PAT: z.string().min(20),
  SYNC_INTERVAL_SECONDS: z.coerce.number().int().min(10).max(86400).default(60),
  MANAGER_BEARER_TOKEN: z.string().min(16).optional(),
});

export type AppEnvironment = z.infer<typeof environmentSchema>;

let cachedEnvironment: AppEnvironment | null = null;

export const readEnvironment = (): AppEnvironment => {
  if (cachedEnvironment) {
    return cachedEnvironment;
  }

  const parsed = environmentSchema.safeParse(process.env);

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${issues}`);
  }

  cachedEnvironment = parsed.data;
  return cachedEnvironment;
};
