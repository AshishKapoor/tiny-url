import type { NextFunction, Request, Response } from 'express'
import { BadRequestError } from '../../shared/errors/http-error'
import { createShortUrlSchema, shortCodeParamSchema } from './url.schema'
import type { UrlService } from './url.service'
import { urlService } from './url.service'

class UrlController {
  constructor(private readonly service: UrlService) {}

  async createShortUrl(req: Request, res: Response, next: NextFunction) {
    try {
      const payload = createShortUrlSchema.parse(req.body)

      const forwardedFor = req.headers['x-forwarded-for']
      const requestIp = Array.isArray(forwardedFor)
        ? forwardedFor[0]
        : forwardedFor?.split(',')[0]?.trim()

      const result = await this.service.createShortUrl({
        ...payload,
        requestIp: req.ip ?? requestIp,
      })

      res.status(201).json(result)
    } catch (error) {
      next(error)
    }
  }

  async redirect(req: Request, res: Response, next: NextFunction) {
    try {
      const params = shortCodeParamSchema.safeParse(req.params)
      if (!params.success) {
        throw new BadRequestError('Invalid short code', params.error.flatten())
      }

      const record = await this.service.resolveShortUrl(params.data.code)
      res.redirect(302, record.longUrl)
    } catch (error) {
      next(error)
    }
  }

  async getStats(req: Request, res: Response, next: NextFunction) {
    try {
      const params = shortCodeParamSchema.safeParse(req.params)
      if (!params.success) {
        throw new BadRequestError('Invalid short code', params.error.flatten())
      }

      const result = await this.service.getUrlStats(params.data.code)
      res.json(result)
    } catch (error) {
      next(error)
    }
  }
}

export const urlController = new UrlController(urlService)
