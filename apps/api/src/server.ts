import {createApp} from './app.ts';
import {loadEnv} from './config/env.ts';
import {createPrismaClient} from './db/prisma.ts';
import {createLogger} from './logging/logger.ts';
import {PrismaSessionStore} from './services/prisma-session-store.ts';

const env = loadEnv();

if (!env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required to start the Word Clash API');
}

const logger = createLogger(env);
const prisma = createPrismaClient(env.DATABASE_URL);
const sessionStore = new PrismaSessionStore(prisma);
const app = createApp({env, logger, sessionStore, prisma});

const server = app.listen(env.PORT, () => {
  logger.info(
    {port: env.PORT},
    `Word Clash API running at http://localhost:${env.PORT}`,
  );
});

async function shutdown(signal: string): Promise<void> {
  logger.info({signal}, 'Shutting down API');
  server.close();
  await prisma.$disconnect();
  process.exit(0);
}

process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});
process.on('SIGINT', () => {
  void shutdown('SIGINT');
});