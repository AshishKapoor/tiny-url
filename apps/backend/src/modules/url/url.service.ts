import { randomBytes } from 'node:crypto'
import { env } from '../../config/env'
import {
  ConflictError,
  GoneError,
  NotFoundError,
} from '../../shared/errors/http-error'
import type { CreateShortUrlInput } from './url.schema'
import type { UrlRecord, UrlRepository } from './url.repository'
import { InMemoryUrlRepository } from './url.repository'

const alphabet =
  '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
const millisInDay = 86_400_000

export interface UrlServiceOptions {
  shortCodeLength: number
  baseUrl: string
  cacheTtlSeconds: number
}

export interface CreateShortUrlArgs extends CreateShortUrlInput {
  requestIp?: string
}

export interface ShortUrlResponse {
  code: string
  longUrl: string
  shortUrl: string
  expiresAt?: string
  createdAt: string
  lastAccessedAt?: string
  hitCount: number
}

type CacheEntry = {
  record: UrlRecord
  expiresAt: number
}

export class UrlService {
  private readonly cache = new Map<string, CacheEntry>()

  constructor(
    private readonly repository: UrlRepository,
    private readonly options: UrlServiceOptions,
  ) {}

  async createShortUrl(input: CreateShortUrlArgs): Promise<ShortUrlResponse> {
    const normalizedLongUrl = this.normalizeUrl(input.longUrl)

    if (input.customAlias) {
      const existing = await this.repository.findByCode(input.customAlias)
      if (existing) {
        throw new ConflictError('Custom alias already exists')
      }
    } else {
      const existing = await this.repository.findByLongUrl(normalizedLongUrl)
      if (existing && !this.isExpired(existing)) {
        this.storeInCache(existing)
        return this.toResponse(existing)
      }
    }

    const code = input.customAlias ?? (await this.generateUniqueCode())

    const record = await this.repository.save({
      code,
      longUrl: normalizedLongUrl,
      shortUrl: this.buildShortUrl(code),
      createdAt: new Date(),
      updatedAt: new Date(),
      expiresAt: this.resolveExpiry(input.expiryInDays),
      hitCount: 0,
      metadata: {
        createdByIp: input.requestIp,
      },
    })

    this.storeInCache(record)
    return this.toResponse(record)
  }

  async resolveShortUrl(code: string): Promise<UrlRecord> {
    const cached = this.getFromCache(code)
    if (cached) {
      await this.repository.incrementHitCount(code)
      const fresh = await this.repository.findByCode(code)
      if (fresh) {
        if (this.isExpired(fresh)) {
          await this.repository.delete(code)
          this.cache.delete(code)
          throw new GoneError('Short URL has expired')
        }
        this.storeInCache(fresh)
        return fresh
      }
    }

    const record = await this.repository.findByCode(code)
    if (!record) {
      throw new NotFoundError('Short URL not found')
    }

    if (this.isExpired(record)) {
      await this.repository.delete(code)
      this.cache.delete(code)
      throw new GoneError('Short URL has expired')
    }

    const updated = await this.repository.incrementHitCount(code)
    if (updated) {
      this.storeInCache(updated)
      return updated
    }

    this.storeInCache(record)
    return record
  }

  async getUrlStats(code: string): Promise<ShortUrlResponse> {
    const record = await this.repository.findByCode(code)
    if (!record) {
      throw new NotFoundError('Short URL not found')
    }

    if (this.isExpired(record)) {
      throw new GoneError('Short URL has expired')
    }

    return this.toResponse(record)
  }

  private async generateUniqueCode(): Promise<string> {
    const maxAttempts = 5
    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      const code = this.generateCode(this.options.shortCodeLength)
      const exists = await this.repository.findByCode(code)
      if (!exists) {
        return code
      }
    }

    throw new ConflictError('Unable to allocate short code, please retry')
  }

  private generateCode(length: number): string {
    if (length <= 0) {
      throw new Error('Length must be greater than zero')
    }

    const chars: string[] = []
    const maxMultiple = Math.floor(256 / alphabet.length) * alphabet.length

    while (chars.length < length) {
      const bytes = randomBytes(length)
      for (let i = 0; i < bytes.length && chars.length < length; i += 1) {
        const byte = bytes[i]
        if (byte >= maxMultiple) {
          continue
        }
        const index = byte % alphabet.length
        chars.push(alphabet[index])
      }
    }

    return chars.join('')
  }

  private buildShortUrl(code: string): string {
    return `${this.options.baseUrl.replace(/\/$/, '')}/${code}`
  }

  private resolveExpiry(expiryInDays?: number) {
    if (!expiryInDays) {
      return undefined
    }

    return new Date(Date.now() + expiryInDays * millisInDay)
  }

  private normalizeUrl(longUrl: string): string {
    const url = new URL(longUrl)
    return url.toString()
  }

  private isExpired(record: UrlRecord): boolean {
    return Boolean(record.expiresAt && record.expiresAt.getTime() < Date.now())
  }

  private storeInCache(record: UrlRecord) {
    if (this.options.cacheTtlSeconds <= 0) {
      return
    }

    this.cache.set(record.code, {
      record,
      expiresAt: Date.now() + this.options.cacheTtlSeconds * 1000,
    })
  }

  private getFromCache(code: string): UrlRecord | null {
    if (this.options.cacheTtlSeconds <= 0) {
      return null
    }

    const entry = this.cache.get(code)
    if (!entry) {
      return null
    }

    if (entry.expiresAt < Date.now()) {
      this.cache.delete(code)
      return null
    }

    if (this.isExpired(entry.record)) {
      this.cache.delete(code)
      return null
    }

    return entry.record
  }

  private toResponse(record: UrlRecord): ShortUrlResponse {
    return {
      code: record.code,
      longUrl: record.longUrl,
      shortUrl: record.shortUrl,
      createdAt: record.createdAt.toISOString(),
      expiresAt: record.expiresAt?.toISOString(),
      lastAccessedAt: record.lastAccessedAt?.toISOString(),
      hitCount: record.hitCount,
    }
  }
}

const defaultRepository = new InMemoryUrlRepository()

export const urlService = new UrlService(defaultRepository, {
  shortCodeLength: env.SHORT_CODE_LENGTH,
  baseUrl: env.resolvedAppBaseUrl,
  cacheTtlSeconds: env.CACHE_TTL_SECONDS,
})
