const prisma = require('../../shared/database/prismaClient');

async function createParticipant(data) {
  return prisma.participant.create({ data });
}

async function getParticipantById(id) {
  return prisma.participant.findUnique({
    where: { id },
  });
}

async function getParticipantByEmail(email) {
  return prisma.participant.findUnique({
    where: { email },
  });
}

async function listParticipants() {
  return prisma.participant.findMany({
    orderBy: { createdAt: 'desc' },
  });
}

async function updateParticipant(id, data) {
  return prisma.participant.update({
    where: { id },
    data,
  });
}

async function deleteParticipant(id) {
  return prisma.participant.delete({
    where: { id },
  });
}

module.exports = {
  createParticipant,
  getParticipantById,
  getParticipantByEmail,
  listParticipants,
  updateParticipant,
  deleteParticipant,
};
