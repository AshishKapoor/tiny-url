export interface UrlMetadata {
  createdByIp?: string
}

export interface UrlRecord {
  code: string
  longUrl: string
  shortUrl: string
  createdAt: Date
  updatedAt: Date
  expiresAt?: Date
  lastAccessedAt?: Date
  hitCount: number
  metadata?: UrlMetadata
}

export interface UrlRepository {
  save(record: UrlRecord): Promise<UrlRecord>
  findByCode(code: string): Promise<UrlRecord | null>
  findByLongUrl(longUrl: string): Promise<UrlRecord | null>
  incrementHitCount(code: string): Promise<UrlRecord | null>
  delete(code: string): Promise<void>
}

export class InMemoryUrlRepository implements UrlRepository {
  private readonly storage = new Map<string, UrlRecord>()

  async save(record: UrlRecord): Promise<UrlRecord> {
    const now = new Date()
    const existing = this.storage.get(record.code)
    const stored: UrlRecord = {
      ...record,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    }
    this.storage.set(stored.code, stored)
    return { ...stored }
  }

  async findByCode(code: string): Promise<UrlRecord | null> {
    const record = this.storage.get(code)
    if (!record) {
      return null
    }

    return { ...record }
  }

  async findByLongUrl(longUrl: string): Promise<UrlRecord | null> {
    for (const record of this.storage.values()) {
      if (record.longUrl === longUrl) {
        return { ...record }
      }
    }

    return null
  }

  async incrementHitCount(code: string): Promise<UrlRecord | null> {
    const record = this.storage.get(code)
    if (!record) {
      return null
    }

    const updated: UrlRecord = {
      ...record,
      hitCount: record.hitCount + 1,
      lastAccessedAt: new Date(),
      updatedAt: new Date(),
    }

    this.storage.set(code, updated)
    return { ...updated }
  }

  async delete(code: string): Promise<void> {
    this.storage.delete(code)
  }
}
