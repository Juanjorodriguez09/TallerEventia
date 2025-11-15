// tests/system/events.system.test.js
const request = require('supertest');
const { createApp } = require('../../src/api');
const prisma = require('../../src/shared/database/prismaClient');

describe('System: /events', () => {
  let app;

  beforeAll(async () => {
    app = createApp();
    // limpiar datos relacionados para no tener basura
    await prisma.attendance.deleteMany();
    await prisma.participant.deleteMany();
    await prisma.event.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('debe crear un evento (POST /events)', async () => {
    const res = await request(app)
      .post('/events')
      .send({
        name: 'Evento de prueba',
        description: 'Evento creado en test de sistema',
        location: 'Sala 1',
        capacity: 50,
        startDate: '2026-01-01T10:00:00.000Z',
        endDate: '2026-01-01T12:00:00.000Z',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.name).toBe('Evento de prueba');
  });

  it('debe listar eventos (GET /events)', async () => {
    const res = await request(app).get('/events');

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(1);
  });
});
