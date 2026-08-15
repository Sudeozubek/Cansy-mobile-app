import { z } from 'zod';

/** Always allowed in development — avoids .env drift when admin port changes. */
export const LOCAL_DEV_CORS_ORIGINS = [
  'http://localhost:8081',
  'http://localhost:19006',
  'http://localhost:5173',
  'http://localhost:5180',
] as const;

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().url().or(z.string().startsWith('postgresql://')),
  API_PORT: z.coerce.number().int().positive().default(3000),
  API_HOST: z.string().default('0.0.0.0'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('30d'),
  CORS_ORIGINS: z.string().default('http://localhost:8081,http://localhost:19006,http://localhost:5180'),
  UPLOAD_MAX_SIZE_MB: z.coerce.number().int().positive().default(10),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default('gpt-4o-mini'),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default('gemini-3.1-flash-lite'),
  GEMINI_API_BASE_URL: z
    .string()
    .url()
    .default('https://generativelanguage.googleapis.com/v1beta'),
  NVIDIA_API_KEY: z.string().optional(),
  NVIDIA_API_BASE_URL: z.string().url().default('https://integrate.api.nvidia.com/v1'),
  NVIDIA_MODEL: z.string().default('meta/llama-3.1-8b-instruct'),
});

export type ApiEnv = z.infer<typeof envSchema> & {
  corsOrigins: string[];
};

export function loadApiEnv(env: NodeJS.ProcessEnv = process.env): ApiEnv {
  const parsed = envSchema.safeParse(env);
  if (!parsed.success) {
    const formatted = parsed.error.flatten().fieldErrors;
    throw new Error(`Invalid environment configuration: ${JSON.stringify(formatted)}`);
  }

  const configured = parsed.data.CORS_ORIGINS.split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  const corsOrigins =
    parsed.data.NODE_ENV === 'development'
      ? [...new Set([...configured, ...LOCAL_DEV_CORS_ORIGINS])]
      : configured;

  return {
    ...parsed.data,
    corsOrigins,
  };
}
