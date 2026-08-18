import { createApp } from './app.js';
import env from './config/env.js';
import { API_PREFIX } from './config/constants.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import logger from './utils/logger.js';

async function start() {
  try {
    await connectDatabase();
  } catch (error) {
    logger.error('Could not reach MongoDB:', error.message);
    logger.error('Check that mongod is running and MONGODB_URI in server/.env is correct.');
    process.exit(1);
  }

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info(`API listening on http://localhost:${env.PORT}${API_PREFIX}`);
    logger.info(`Environment: ${env.NODE_ENV}`);
  });

  const shutdown = async (signal) => {
    logger.info(`${signal} received, shutting down`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled promise rejection:', reason);
  });

  process.on('uncaughtException', (error) => {
    logger.error('Uncaught exception:', error);
    process.exit(1);
  });
}

start();
