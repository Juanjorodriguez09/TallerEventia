const prisma = require('../../shared/database/prismaClient');

async function createEvent(data) {
  return prisma.event.create({ data });
}

async function getEventById(id) {
  return prisma.event.findUnique({
    where: { id },
  });
}

async function listEvents() {
  return prisma.event.findMany({
    orderBy: { startDate: 'asc' },
  });
}

async function updateEvent(id, data) {
  return prisma.event.update({
    where: { id },
    data,
  });
}

async function deleteEvent(id) {
  return prisma.event.delete({
    where: { id },
  });
}

module.exports = {
  createEvent,
  getEventById,
  listEvents,
  updateEvent,
  deleteEvent,
};
