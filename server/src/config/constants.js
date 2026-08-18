export const API_PREFIX = '/api/v1';

export const ROLES = Object.freeze({
  STUDENT: 'student',
  ADMIN: 'admin',
});

export const ROLE_VALUES = Object.freeze(Object.values(ROLES));

export const VERIFICATION_STATUS = Object.freeze({
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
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

export const CLAIM_STATUS = Object.freeze({
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
});

export const MODERATION_STATE = Object.freeze({
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
});

export const CATEGORIES = Object.freeze([
  'Electronics',
  'Mobile Phone',
  'Laptop & Accessories',
  'ID Card',
  'Documents',
  'Books & Notes',
  'Stationery',
  'Calculator',
  'Bag',
  'Wallet & Money',
  'Keys',
  'Clothing',
  'Eyewear',
  'Watch & Jewellery',
  'Sports Equipment',
  'Umbrella',
  'Bicycle',
  'Other',
]);

// Replace with the exact campus location list before the Phase 3 demo.
export const CAMPUS_PLACES = Object.freeze([
  'Academic Building 1',
  'Academic Building 2',
  'CSE Department',
  'EEE Department',
  'ME Department',
  'CE Department',
  'Architecture Department',
  'URP Department',
  'PME Department',
  'BME Department',
  'Central Library',
  'Auditorium',
  'Cafeteria',
  'Central Mosque',
  'Medical Centre',
  'Administrative Building',
  'Gymnasium',
  'Playground',
  'Central Field',
  'Lake Area',
  'Bus Stand',
  'Residential Hall',
  'Staff Quarters',
  'Other',
]);

export const PAGINATION = Object.freeze({
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 12,
  MAX_LIMIT: 50,
});

export const UPLOAD_LIMITS = Object.freeze({
  MAX_FILE_SIZE_BYTES: 5 * 1024 * 1024,
  MAX_FILES_PER_ITEM: 4,
  ALLOWED_MIME_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
});
