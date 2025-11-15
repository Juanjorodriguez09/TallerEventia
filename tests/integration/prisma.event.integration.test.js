// tests/integration/prisma.event.integration.test.js
const prisma = require('../../src/shared/database/prismaClient');

describe('Integration: Prisma Event model', () => {
  beforeAll(async () => {
    await prisma.attendance.deleteMany();
    await prisma.participant.deleteMany();
    await prisma.event.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('debe crear y leer un evento usando Prisma directamente', async () => {
    const created = await prisma.event.create({
      data: {
        name: 'Evento integración',
        description: 'Creado en test de integración',
        location: 'Sala X',
        capacity: 100,
        startDate: new Date('2026-03-01T09:00:00.000Z'),
        endDate: new Date('2026-03-01T11:00:00.000Z'),
      },
    });

    expect(created).toHaveProperty('id');

    const found = await prisma.event.findUnique({
      where: { id: created.id },
    });

    expect(found).not.toBeNull();
    expect(found.name).toBe('Evento integración');
  });
});
