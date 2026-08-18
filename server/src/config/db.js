import mongoose from 'mongoose';
import env from './env.js';
import logger from '../utils/logger.js';

mongoose.set('strictQuery', true);

const CONNECTION_STATES = ['disconnected', 'connected', 'connecting', 'disconnecting'];

export async function connectDatabase(uri = env.MONGODB_URI) {
  mongoose.connection.on('connected', () => logger.info('MongoDB connected'));
  mongoose.connection.on('error', (error) => logger.error('MongoDB error', error.message));
  mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  return mongoose.connection;
}

export async function disconnectDatabase() {
  await mongoose.connection.close();
}

export function getDatabaseStatus() {
  return CONNECTION_STATES[mongoose.connection.readyState] ?? 'unknown';
}

export default { connectDatabase, disconnectDatabase, getDatabaseStatus };
