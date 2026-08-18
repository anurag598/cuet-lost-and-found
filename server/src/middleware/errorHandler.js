import mongoose from 'mongoose';
import { ZodError } from 'zod';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';
import logger from '../utils/logger.js';

function normalize(error) {
  if (error instanceof ApiError) return error;

  if (error instanceof ZodError) {
    return ApiError.unprocessable('Some fields need fixing', {
      errors: error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    });
  }

  if (error instanceof mongoose.Error.ValidationError) {
    return ApiError.unprocessable('Some fields need fixing', {
      errors: Object.values(error.errors).map((fieldError) => ({
        field: fieldError.path,
        message: fieldError.message,
      })),
    });
  }

  if (error instanceof mongoose.Error.CastError) {
    return ApiError.badRequest(`"${error.value}" is not a valid ${error.path}`, {
      code: 'INVALID_ID',
    });
  }

  if (error?.code === 11000) {
    const field = Object.keys(error.keyPattern ?? {})[0] ?? 'value';
    return ApiError.conflict(`That ${field} is already registered`, {
      code: 'DUPLICATE_KEY',
      errors: [{ field, message: 'Already in use' }],
    });
  }

  if (error?.name === 'TokenExpiredError') {
    return ApiError.unauthorized('Your session expired, please sign in again', {
      code: 'TOKEN_EXPIRED',
    });
  }

  if (error?.name === 'JsonWebTokenError') {
    return ApiError.unauthorized('Invalid session token', { code: 'TOKEN_INVALID' });
  }

  if (error?.type === 'entity.too.large') {
    return new ApiError(413, 'That upload is too large', { code: 'PAYLOAD_TOO_LARGE' });
  }

  return ApiError.internal(error?.message || 'Something went wrong', { cause: error });
}

// Express identifies error middleware by arity, so `next` must stay declared.
// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, next) {
  const apiError = normalize(error);

  if (apiError.statusCode >= 500) {
    logger.error(`${req.method} ${req.originalUrl} —`, apiError.message, '\n', error?.stack ?? '');
  } else {
    logger.debug(`${req.method} ${req.originalUrl} — ${apiError.statusCode} ${apiError.code}`);
  }

  const body = {
    success: false,
    message:
      apiError.statusCode >= 500 && env.isProduction ? 'Something went wrong' : apiError.message,
    code: apiError.code,
  };

  if (apiError.errors?.length) body.errors = apiError.errors;
  if (!env.isProduction && apiError.statusCode >= 500) body.stack = error?.stack;

  res.status(apiError.statusCode).json(body);
}

export default errorHandler;
