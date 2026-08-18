import { jest, describe, it, expect, beforeAll } from '@jest/globals';
import request from 'supertest';
import { createApp } from '../src/app.js';

jest.setTimeout(15000);

let app;

beforeAll(() => {
  // The app is built without a database connection on purpose — this is what
  // splitting app.js from server.js buys us.
  app = createApp();
});

describe('GET /api/v1/health', () => {
  it('reports the API state in the success envelope', async () => {
    const response = await request(app).get('/api/v1/health');

    expect([200, 503]).toContain(response.status);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toEqual(
      expect.objectContaining({
        status: expect.any(String),
        environment: 'test',
        database: expect.any(String),
        uptimeSeconds: expect.any(Number),
        timestamp: expect.any(String),
      })
    );
  });
});

describe('GET /api/v1/health/meta', () => {
  it('returns the category and location lists the frontend builds dropdowns from', async () => {
    const response = await request(app).get('/api/v1/health/meta');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.itemTypes).toEqual(['lost', 'found']);
    expect(response.body.data.categories.length).toBeGreaterThan(0);
    expect(response.body.data.places.length).toBeGreaterThan(0);
  });
});

describe('unknown routes', () => {
  it('fall through to the shared error envelope', async () => {
    const response = await request(app).get('/api/v1/does-not-exist');

    expect(response.status).toBe(404);
    expect(response.body).toEqual(
      expect.objectContaining({
        success: false,
        code: 'ROUTE_NOT_FOUND',
        message: expect.stringContaining('does-not-exist'),
      })
    );
    expect(response.body.data).toBeUndefined();
  });
});
