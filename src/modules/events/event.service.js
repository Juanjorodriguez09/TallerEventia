const {
  createEvent,
  getEventById,
  listEvents,
  updateEvent,
  deleteEvent,
} = require('./event.repository');

function validateEventPayload(payload) {
  const { name, capacity, startDate, endDate } = payload;

  if (!name || typeof name !== 'string') {
    const err = new Error('Event name is required and must be a string');
    err.status = 400;
    throw err;
  }

  if (capacity == null || isNaN(Number(capacity)) || Number(capacity) <= 0) {
    const err = new Error('Event capacity must be a positive number');
    err.status = 400;
    throw err;
  }

  if (!startDate) {
    const err = new Error('Event startDate is required');
    err.status = 400;
    throw err;
  }

  const start = new Date(startDate);
  if (isNaN(start.getTime())) {
    const err = new Error('Invalid startDate format');
    err.status = 400;
    throw err;
  }

  if (endDate) {
    const end = new Date(endDate);
    if (isNaN(end.getTime())) {
      const err = new Error('Invalid endDate format');
      err.status = 400;
      throw err;
    }

    if (end <= start) {
      const err = new Error('endDate must be greater than startDate');
      err.status = 400;
      throw err;
    }
  }
}

async function createEventService(payload) {
  validateEventPayload(payload);

  const data = {
    name: payload.name,
    description: payload.description ?? null,
    location: payload.location ?? null,
    capacity: Number(payload.capacity),
    startDate: new Date(payload.startDate),
    endDate: payload.endDate ? new Date(payload.endDate) : null,
    isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : true,
  };

  const event = await createEvent(data);
  return event;
}

async function getEventByIdService(id) {
  const numericId = Number(id);
  if (isNaN(numericId)) {
    const err = new Error('Invalid event id');
    err.status = 400;
    throw err;
  }

  const event = await getEventById(numericId);
  if (!event) {
    const err = new Error('Event not found');
    err.status = 404;
    throw err;
  }

  return event;
}

async function listEventsService() {
  const events = await listEvents();
  return events;
}

async function updateEventService(id, payload) {
  const numericId = Number(id);
  if (isNaN(numericId)) {
    const err = new Error('Invalid event id');
    err.status = 400;
    throw err;
  }

  // Permitir updates parciales, pero si mandan campos clave, los validamos
  const dataToUpdate = {};

  if (payload.name !== undefined) {
    if (!payload.name || typeof payload.name !== 'string') {
      const err = new Error('Event name must be a non-empty string');
      err.status = 400;
      throw err;
    }
    dataToUpdate.name = payload.name;
  }

  if (payload.description !== undefined) {
    dataToUpdate.description = payload.description;
  }

  if (payload.location !== undefined) {
    dataToUpdate.location = payload.location;
  }

  if (payload.capacity !== undefined) {
    if (
      payload.capacity == null ||
      isNaN(Number(payload.capacity)) ||
      Number(payload.capacity) <= 0
    ) {
      const err = new Error('Event capacity must be a positive number');
      err.status = 400;
      throw err;
    }
    dataToUpdate.capacity = Number(payload.capacity);
  }

  if (payload.startDate !== undefined) {
    const start = new Date(payload.startDate);
    if (isNaN(start.getTime())) {
      const err = new Error('Invalid startDate format');
      err.status = 400;
      throw err;
    }
    dataToUpdate.startDate = start;
  }

  if (payload.endDate !== undefined) {
    if (payload.endDate === null) {
      dataToUpdate.endDate = null;
    } else {
      const end = new Date(payload.endDate);
      if (isNaN(end.getTime())) {
        const err = new Error('Invalid endDate format');
        err.status = 400;
        throw err;
      }

      // Si también se envió startDate en el mismo payload, comparamos con ese
      const startDateToCompare =
        dataToUpdate.startDate ||
        (await getEventById(numericId))?.startDate;

      if (startDateToCompare && end <= new Date(startDateToCompare)) {
        const err = new Error('endDate must be greater than startDate');
        err.status = 400;
        throw err;
      }

      dataToUpdate.endDate = end;
    }
  }

  if (payload.isActive !== undefined) {
    dataToUpdate.isActive = Boolean(payload.isActive);
  }

  try {
    const updated = await updateEvent(numericId, dataToUpdate);
    return updated;
  } catch (error) {
    if (error.code === 'P2025') {
      const err = new Error('Event not found');
      err.status = 404;
      throw err;
    }
    throw error;
  }
}

async function deleteEventService(id) {
  const numericId = Number(id);
  if (isNaN(numericId)) {
    const err = new Error('Invalid event id');
    err.status = 400;
    throw err;
  }

  try {
    await deleteEvent(numericId);
  } catch (error) {
    if (error.code === 'P2025') {
      const err = new Error('Event not found');
      err.status = 404;
      throw err;
    }
    throw error;
  }
}

module.exports = {
  createEventService,
  getEventByIdService,
  listEventsService,
  updateEventService,
  deleteEventService,
};
