// src/modules/attendance/attendance.service.js
const prisma = require('../../shared/database/prismaClient');
const { getJson, setJson, delKey } = require('../../shared/cache/redisClient');

const {
  createAttendance,
  findAttendanceByEventAndParticipant,
  countActiveAttendanceByEvent,
  listAttendanceByEvent,
  countAttendanceByStatus,
} = require('./attendance.repository');


function validateIds(eventId, participantId) {
  const eId = Number(eventId);
  const pId = Number(participantId);

  if (isNaN(eId) || eId <= 0) {
    const err = new Error('Invalid eventId');
    err.status = 400;
    throw err;
  }

  if (isNaN(pId) || pId <= 0) {
    const err = new Error('Invalid participantId');
    err.status = 400;
    throw err;
  }

  return { eId, pId };
}

// Registrar asistencia a un evento
async function registerAttendanceService(payload) {
  const { eventId, participantId } = payload;

  const { eId, pId } = validateIds(eventId, participantId);

  // 1. Verificar que el evento exista y esté activo
  const event = await prisma.event.findUnique({
    where: { id: eId },
  });

  if (!event) {
    const err = new Error('Event not found');
    err.status = 404;
    throw err;
  }

  if (!event.isActive) {
    const err = new Error('Event is not active');
    err.status = 400;
    throw err;
  }

  // 2. Verificar que el participante exista
  const participant = await prisma.participant.findUnique({
    where: { id: pId },
  });

  if (!participant) {
    const err = new Error('Participant not found');
    err.status = 404;
    throw err;
  }

  // 3. Evitar doble registro
  const existing = await findAttendanceByEventAndParticipant(eId, pId);
  if (existing && existing.status !== 'CANCELLED') {
    const err = new Error('Participant is already registered for this event');
    err.status = 409;
    throw err;
  }

  // 4. Validar capacidad
  const currentCount = await countActiveAttendanceByEvent(eId);
  if (currentCount >= event.capacity) {
    const err = new Error('Event is full');
    err.status = 400;
    throw err;
  }

    // 5. Crear registro de asistencia
  const attendance = await createAttendance({
    eventId: eId,
    participantId: pId,
    // status por defecto: REGISTERED (lo pone Prisma)
  });

  // 6. Invalidar caché de estadísticas de este evento
  const cacheKey = `event:${eId}:stats`;
  await delKey(cacheKey);

  return attendance;

}

// Listar asistentes de un evento
async function listAttendanceByEventService(eventId) {
  const eId = Number(eventId);
  if (isNaN(eId) || eId <= 0) {
    const err = new Error('Invalid eventId');
    err.status = 400;
    throw err;
  }

  // opcional: asegurar que el evento existe
  const event = await prisma.event.findUnique({ where: { id: eId } });
  if (!event) {
    const err = new Error('Event not found');
    err.status = 404;
    throw err;
  }

  const attendance = await listAttendanceByEvent(eId);
  return attendance;
}

async function getEventAttendanceStatsService(eventId) {
  const eId = Number(eventId);
  if (isNaN(eId) || eId <= 0) {
    const err = new Error('Invalid eventId');
    err.status = 400;
    throw err;
  }

  const cacheKey = `event:${eId}:stats`;

  // 1. Intentar leer desde caché
  const cached = await getJson(cacheKey);
  if (cached) {
    return {
      ...cached,
      fromCache: true, // para saber que vino de Redis
    };
  }

  // 2. Si no hay caché, calcular desde la base de datos
  const event = await prisma.event.findUnique({ where: { id: eId } });
  if (!event) {
    const err = new Error('Event not found');
    err.status = 404;
    throw err;
  }

  const [totalRegistered, totalAttended, totalCancelled] = await Promise.all([
    countAttendanceByStatus(eId, 'REGISTERED'),
    countAttendanceByStatus(eId, 'ATTENDED'),
    countAttendanceByStatus(eId, 'CANCELLED'),
  ]);

  const totalActive = totalRegistered + totalAttended;
  const availableSpots = Math.max(event.capacity - totalActive, 0);

  const stats = {
    eventId: eId,
    eventName: event.name,
    capacity: event.capacity,
    totalRegistered,
    totalAttended,
    totalCancelled,
    totalActive,
    availableSpots,
  };

  // 3. Guardar en caché con TTL de 60 segundos (por ejemplo)
  await setJson(cacheKey, stats, 60);

  return {
    ...stats,
    fromCache: false,
  };
}

module.exports = {
  registerAttendanceService,
  listAttendanceByEventService,
  getEventAttendanceStatsService,
};
