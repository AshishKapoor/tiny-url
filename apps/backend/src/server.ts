import compression from 'compression'
import cors, { type CorsOptions } from 'cors'
import express from 'express'
import rateLimit from 'express-rate-limit'
import helmet from 'helmet'
import { env } from './config/env'
import { healthRouter } from './modules/health/health.routes'
import {
  apiRouter as urlApiRouter,
  redirectRouter as urlRedirectRouter,
} from './modules/url/url.routes'
import { errorHandler } from './shared/middleware/error-handler'
import { notFoundHandler } from './shared/middleware/not-found'

const buildCorsOptions = (): CorsOptions => {
  if (!env.CORS_ORIGIN) {
    return { origin: true }
  }

  const origins = env.CORS_ORIGIN.split(',')
    .map(origin => origin.trim())
    .filter(Boolean)
  return { origin: origins }
}

export const createServer = () => {
  const app = express()

  app.set('trust proxy', 1)
  app.disable('x-powered-by')

  app.use(helmet())
  app.use(cors(buildCorsOptions()))
  app.use(compression())
  app.use(express.json({ limit: env.BODY_LIMIT }))
  app.use(express.urlencoded({ extended: true }))

  const limiter = rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX_REQUESTS,
    standardHeaders: true,
    legacyHeaders: false,
  })

  app.use(limiter)

  app.use('/health', healthRouter)
  app.use('/api/v1/urls', urlApiRouter)
  app.use('/', urlRedirectRouter)

  app.use(notFoundHandler)
  app.use(errorHandler)
  return app
}
