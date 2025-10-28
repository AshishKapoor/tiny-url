import { Router } from 'express'
import { asyncHandler } from '../../shared/utils/async-handler'
import { urlController } from './url.controller'

export const apiRouter = Router()
export const redirectRouter = Router()

apiRouter.post(
  '/',
  asyncHandler(urlController.createShortUrl.bind(urlController)),
)
apiRouter.get(
  '/:code/stats',
  asyncHandler(urlController.getStats.bind(urlController)),
)

redirectRouter.get(
  '/:code',
  asyncHandler(urlController.redirect.bind(urlController)),
)
