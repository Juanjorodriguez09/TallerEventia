// tests/system/attendance.system.test.js
const request = require('supertest');
const { createApp } = require('../../src/api');
const prisma = require('../../src/shared/database/prismaClient');

describe('System: attendance flow', () => {
  let app;
  let eventId;
  let participantId;

  beforeAll(async () => {
    app = createApp();

    // limpiar tablas
    await prisma.attendance.deleteMany();
    await prisma.participant.deleteMany();
    await prisma.event.deleteMany();

    // crear evento de prueba
    const event = await prisma.event.create({
      data: {
        name: 'Evento con asistencia',
        description: 'Evento para testing de asistencia',
        location: 'Auditorio',
        capacity: 2,
        startDate: new Date('2026-02-01T09:00:00.000Z'),
        endDate: new Date('2026-02-01T11:00:00.000Z'),
      },
    });
    eventId = event.id;

    // crear participante de prueba
    const participant = await prisma.participant.create({
      data: {
        name: 'Participante Test',
        email: 'participante_test@example.com',
        phone: '3000000000',
      },
    });
    participantId = participant.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('debe registrar asistencia (POST /attendance)', async () => {
    const res = await request(app)
      .post('/attendance')
      .send({
        eventId,
        participantId,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.eventId).toBe(eventId);
    expect(res.body.participantId).toBe(participantId);
  });

  it('debe evitar doble registro al mismo evento', async () => {
    const res = await request(app)
      .post('/attendance')
      .send({
        eventId,
        participantId,
      });

    expect(res.statusCode).toBe(409);
    expect(res.body).toHaveProperty(
      'error',
      'Participant is already registered for this event'
    );
  });

  it('debe traer estadísticas del evento (GET /attendance/event/:id/stats)', async () => {
    const res = await request(app).get(
      `/attendance/event/${eventId}/stats`
    );

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('eventId', eventId);
    expect(res.body).toHaveProperty('capacity');
    expect(res.body).toHaveProperty('totalRegistered');
    expect(res.body).toHaveProperty('availableSpots');
  });
});
