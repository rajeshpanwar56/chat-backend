import http from 'node:http';
import { app } from './app';
import { env } from './config/env';
import { logger } from './config/logger';
import { prisma } from './config/database';

const server = http.createServer(app);

server.listen(env.PORT, () => {
  logger.info({ port: env.PORT }, 'chat backend listening');
});

async function shutdown(signal: string) {
  logger.info({ signal }, 'graceful shutdown started');
  server.close(async (error) => {
    if (error) logger.error({ error }, 'HTTP server close failed');
    await prisma.$disconnect();
    process.exit(error ? 1 : 0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
