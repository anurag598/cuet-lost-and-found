import { getDatabaseStatus } from '../../config/db.js';
import env from '../../config/env.js';
import { sendSuccess } from '../../utils/ApiResponse.js';
import { CATEGORIES, CAMPUS_PLACES, ITEM_TYPES } from '../../config/constants.js';

export function getHealth(_req, res) {
  const database = getDatabaseStatus();

  return sendSuccess(res, {
    status: database === 'connected' ? 200 : 503,
    message: 'CUET Lost and Found API',
    data: {
      status: database === 'connected' ? 'ok' : 'degraded',
      environment: env.NODE_ENV,
      database,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
}

/**
 * Lets the frontend build its dropdowns from one source of truth instead of
 * keeping its own copy of the category and location lists.
 */
export function getMeta(_req, res) {
  return sendSuccess(res, {
    data: {
      itemTypes: Object.values(ITEM_TYPES),
      categories: CATEGORIES,
      places: CAMPUS_PLACES,
    },
  });
}

export default { getHealth, getMeta };
