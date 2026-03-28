import request from 'supertest';
import { createApp } from '../../src/app.js';

describe('health endpoint', () => {
  it('returns healthy status', async () => {
    const app = createApp();

    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
    expect(typeof response.body.timestamp).toBe('string');
  });
});
