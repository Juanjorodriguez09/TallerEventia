// tests/system/health.test.js
const request = require('supertest');
const { createApp } = require('../../src/api');

describe('System: /health', () => {
  it('debe responder con status ok', async () => {
    const app = createApp();
    const res = await request(app).get('/health');

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('status', 'ok');
    expect(res.body).toHaveProperty('env');
  });
});
