import env from '../config/env.js';

const LEVELS = { error: 0, warn: 1, info: 2, debug: 3 };
const activeLevel = env.isTest ? LEVELS.error : env.isProduction ? LEVELS.info : LEVELS.debug;

function emit(level, consoleMethod, args) {
  if (LEVELS[level] > activeLevel) return;
  const stamp = new Date().toISOString();
  consoleMethod(`${stamp} [${level.toUpperCase()}]`, ...args);
}

export const logger = {
  error: (...args) => emit('error', console.error, args),
  warn: (...args) => emit('warn', console.warn, args),
  info: (...args) => emit('info', console.log, args),
  debug: (...args) => emit('debug', console.log, args),
};

export default logger;
