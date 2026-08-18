export const APP_NAME = 'CUET Lost and Found';

export const ROLES = Object.freeze({
  STUDENT: 'student',
  ADMIN: 'admin',
});

export const ITEM_TYPES = Object.freeze({
  LOST: 'lost',
  FOUND: 'found',
});

export const ITEM_STATUS = Object.freeze({
  OPEN: 'open',
  CLAIMED: 'claimed',
  RETURNED: 'returned',
  ARCHIVED: 'archived',
});

// Categories and campus locations deliberately live only on the server and
// arrive from GET /health/meta, so the two never drift apart.
