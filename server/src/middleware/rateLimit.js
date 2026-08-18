import rateLimit from 'express-rate-limit';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

const passthrough = (_req, _res, next) => next();

function build({ windowMs, max, message }) {
  // Not "limit: 0" — express-rate-limit v7 reads that as "block everything".
  if (env.isTest) return passthrough;

  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (_req, _res, next) => next(ApiError.tooMany(message)),
  });
}

/** Applied to the whole API. Generous — it only catches runaway clients. */
export const apiLimiter = build({
  windowMs: 15 * 60 * 1000,
  max: 600,
  message: 'Too many requests, please slow down',
});

/** Phase 1: login and register. Tight, because these are guessable. */
export const authLimiter = build({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Too many attempts. Try again in a few minutes.',
});

/** Phase 2: stops someone flooding the feed with reports. */
export const writeLimiter = build({
  windowMs: 60 * 60 * 1000,
  max: 30,
  message: 'You have posted a lot recently. Try again later.',
});

export default { apiLimiter, authLimiter, writeLimiter };
