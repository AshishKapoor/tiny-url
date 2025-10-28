import http from 'node:http'
import { env } from './config/env'
import { logger } from './logger'
import { createServer } from './server'

const bootstrap = async () => {
  const app = createServer()
  const server = http.createServer(app)

  server.listen(env.PORT, () => {
    logger.info({ port: env.PORT }, 'Server listening')
  })

  const signals: NodeJS.Signals[] = ['SIGINT', 'SIGTERM']

  const shutdown = (signal: NodeJS.Signals) => {
    logger.info({ signal }, 'Received shutdown signal')
    server.close(err => {
      if (err) {
        logger.error({ err }, 'Error while closing server')
        process.exitCode = 1
      }
      process.exit()
    })
  }

  signals.forEach(signal => {
    process.on(signal, shutdown)
  })
}

bootstrap().catch(err => {
  logger.error({ err }, 'Failed to bootstrap application')
  process.exit(1)
})
