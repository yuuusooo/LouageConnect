import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app';
import { signToken } from './middleware/auth';

const app = createApp();

describe('API foundation (no database needed)', () => {
  it('answers the health check', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
  });

  it('refuses protected routes without a token (401)', async () => {
    const res = await request(app).get('/api/admin/stats');
    expect(res.status).toBe(401);
  });

  it("refuses another role's space (403)", async () => {
    const token = signToken({ id: 2, role: 'passenger' });
    const res = await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });
});
