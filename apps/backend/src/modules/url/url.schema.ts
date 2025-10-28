import { z } from 'zod'

const customAliasRegex = /^[A-Za-z0-9_-]+$/

export const createShortUrlSchema = z.object({
  longUrl: z.string().url(),
  customAlias: z
    .string()
    .min(4)
    .max(32)
    .regex(
      customAliasRegex,
      'Alias may only include letters, numbers, dashes, and underscores',
    )
    .optional(),
  expiryInDays: z.coerce.number().int().min(1).max(365).optional(),
})

export const shortCodeParamSchema = z.object({
  code: z.string().min(4).max(64).regex(customAliasRegex, 'Invalid short code'),
})

export type CreateShortUrlInput = z.infer<typeof createShortUrlSchema>
export type ShortCodeParam = z.infer<typeof shortCodeParamSchema>
