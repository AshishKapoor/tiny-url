import { config as loadEnv } from 'dotenv'
import { z } from 'zod'

loadEnv()

const EnvSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(3001),
  APP_BASE_URL: z.string().url().optional(),
  CORS_ORIGIN: z.string().optional(),
  BODY_LIMIT: z.string().default('1mb'),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(200),
  SHORT_CODE_LENGTH: z.coerce.number().int().min(4).max(12).default(8),
  CACHE_TTL_SECONDS: z.coerce.number().int().min(0).default(30),
})

type Env = z.infer<typeof EnvSchema>

const parsed = EnvSchema.safeParse(process.env)

if (!parsed.success) {
  const formatted = parsed.error.format()
  throw new Error(
    `Invalid environment configuration: ${JSON.stringify(formatted)}`,
  )
}

const baseUrlFallback = `http://localhost:${parsed.data.PORT}`

export const env: Env & { resolvedAppBaseUrl: string } = {
  ...parsed.data,
  resolvedAppBaseUrl: parsed.data.APP_BASE_URL ?? baseUrlFallback,
}
