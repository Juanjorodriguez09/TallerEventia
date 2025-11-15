// src/modules/attendance/attendance.repository.js
const prisma = require('../../shared/database/prismaClient');

// Crear un registro de asistencia
async function createAttendance(data) {
  return prisma.attendance.create({
    data,
    include: {
      event: true,
      participant: true,
    },
  });
}

// Buscar asistencia por evento y participante (para evitar duplicados)
async function findAttendanceByEventAndParticipant(eventId, participantId) {
  return prisma.attendance.findFirst({
    where: {
      eventId,
      participantId,
    },
  });
}

// Contar asistentes "activos" (REGISTERED o ATTENDED) de un evento
async function countActiveAttendanceByEvent(eventId) {
  return prisma.attendance.count({
    where: {
      eventId,
      status: { in: ['REGISTERED', 'ATTENDED'] },
    },
  });
}

// Listar asistencias de un evento
async function listAttendanceByEvent(eventId) {
  return prisma.attendance.findMany({
    where: { eventId },
    include: {
      participant: true,
    },
    orderBy: { registeredAt: 'asc' },
  });
}

// Contar por estado (para estadísticas)
async function countAttendanceByStatus(eventId, status) {
  return prisma.attendance.count({
    where: {
      eventId,
      status,
    },
  });
}

module.exports = {
  createAttendance,
  findAttendanceByEventAndParticipant,
  countActiveAttendanceByEvent,
  listAttendanceByEvent,
  countAttendanceByStatus,
};
