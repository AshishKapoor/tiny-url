import type { NextFunction, Request, Response } from 'express'
import { NotFoundError } from '../errors/http-error'

export const notFoundHandler = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  next(new NotFoundError(`Route ${req.method} ${req.originalUrl} not found`))
}
