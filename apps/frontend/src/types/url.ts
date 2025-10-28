export type ShortUrl = {
  code: string;
  longUrl: string;
  shortUrl: string;
  createdAt: string;
  expiresAt?: string;
  lastAccessedAt?: string;
  hitCount: number;
};

export type CreateShortUrlPayload = {
  longUrl: string;
  customAlias?: string;
  expiryInDays?: number;
};
