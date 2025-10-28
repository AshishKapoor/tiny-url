import { InMemoryUrlRepository } from './url.repository'
import { UrlService } from './url.service'

const createService = () =>
  new UrlService(new InMemoryUrlRepository(), {
    shortCodeLength: 6,
    baseUrl: 'https://sho.rt',
    cacheTtlSeconds: 60,
  })

describe('UrlService', () => {
  it('creates a short URL with generated code', async () => {
    const service = createService()

    const result = await service.createShortUrl({
      longUrl: 'https://example.com/path',
    })

    expect(result.code).toHaveLength(6)
    expect(result.shortUrl).toBe(`https://sho.rt/${result.code}`)
    expect(result.hitCount).toBe(0)
  })

  it('supports custom aliases', async () => {
    const service = createService()

    const result = await service.createShortUrl({
      longUrl: 'https://example.com/custom',
      customAlias: 'myAlias',
    })

    expect(result.code).toBe('myAlias')
  })

  it('returns same short URL if long URL already exists', async () => {
    const service = createService()

    const first = await service.createShortUrl({
      longUrl: 'https://example.com/repeat',
    })
    const second = await service.createShortUrl({
      longUrl: 'https://example.com/repeat',
    })

    expect(second.code).toBe(first.code)
  })

  it('increments hit count on resolve', async () => {
    const service = createService()
    const created = await service.createShortUrl({
      longUrl: 'https://example.com/redirect',
    })

    await service.resolveShortUrl(created.code)
    const stats = await service.getUrlStats(created.code)

    expect(stats.hitCount).toBe(1)
  })

  it('throws when alias already exists', async () => {
    const service = createService()
    await service.createShortUrl({
      longUrl: 'https://example.com/one',
      customAlias: 'dupAlias',
    })

    await expect(
      service.createShortUrl({
        longUrl: 'https://example.com/two',
        customAlias: 'dupAlias',
      }),
    ).rejects.toThrow('Custom alias already exists')
  })
})
