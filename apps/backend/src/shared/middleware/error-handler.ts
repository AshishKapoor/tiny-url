import type { NextFunction, Request, Response } from 'express'
import { ZodError } from 'zod'
import { logger } from '../../logger'
import { HttpError } from '../errors/http-error'

export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (res.headersSent) {
    next(err)
    return
  }

  if (err instanceof HttpError) {
    if (err.statusCode >= 500) {
      logger.error({ err, path: req.originalUrl }, 'HttpError')
    }

    res.status(err.statusCode).json({
      message: err.message,
      details: err.details,
    })
    return
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      message: 'Validation failed',
      details: err.flatten(),
    })
    return
  }

  logger.error({ err, path: req.originalUrl }, 'Unhandled error')
  res.status(500).json({ message: 'Internal server error' })
}
