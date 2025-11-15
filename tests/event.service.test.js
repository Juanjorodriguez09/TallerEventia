// tests/unit/event.service.test.js
jest.mock('../../src/modules/events/event.repository', () => ({
  createEvent: jest.fn(),
  getEventById: jest.fn(),
  listEvents: jest.fn(),
  updateEvent: jest.fn(),
  deleteEvent: jest.fn(),
}));

const {
  createEventService,
} = require('../../src/modules/events/event.service');
const {
  createEvent,
} = require('../../src/modules/events/event.repository');

describe('Unit: event.service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('debe lanzar error si el nombre está vacío', async () => {
    await expect(
      createEventService({
        name: '',
        capacity: 10,
        startDate: '2026-01-01T10:00:00.000Z',
      })
    ).rejects.toMatchObject({
      message: 'Event name is required and must be a string',
      status: 400,
    });
  });

  it('debe lanzar error si la capacidad es inválida', async () => {
    await expect(
      createEventService({
        name: 'Evento',
        capacity: 0,
        startDate: '2026-01-01T10:00:00.000Z',
      })
    ).rejects.toMatchObject({
      message: 'Event capacity must be a positive number',
      status: 400,
    });
  });

  it('debe llamar a createEvent del repositorio cuando los datos son válidos', async () => {
    createEvent.mockResolvedValue({
      id: 1,
      name: 'Evento válido',
    });

    const result = await createEventService({
      name: 'Evento válido',
      capacity: 10,
      startDate: '2026-01-01T10:00:00.000Z',
      endDate: '2026-01-01T11:00:00.000Z',
    });

    expect(createEvent).toHaveBeenCalledTimes(1);
    expect(result).toHaveProperty('id', 1);
    expect(result).toHaveProperty('name', 'Evento válido');
  });
});
