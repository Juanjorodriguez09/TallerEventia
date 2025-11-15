const {
  createParticipant,
  getParticipantById,
  getParticipantByEmail,
  listParticipants,
  updateParticipant,
  deleteParticipant,
} = require('./participant.repository');

function validateEmail(email) {
  if (!email || typeof email !== 'string') {
    const err = new Error('Email is required and must be a string');
    err.status = 400;
    throw err;
  }

  // Validación simple de formato
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    const err = new Error('Invalid email format');
    err.status = 400;
    throw err;
  }
}

function validateName(name) {
  if (!name || typeof name !== 'string') {
    const err = new Error('Name is required and must be a string');
    err.status = 400;
    throw err;
  }
}

async function createParticipantService(payload) {
  const { name, email, phone } = payload;

  validateName(name);
  validateEmail(email);

  // Evitar duplicados por email
  const existing = await getParticipantByEmail(email);
  if (existing) {
    const err = new Error('Participant with this email already exists');
    err.status = 409; // Conflict
    throw err;
  }

  const participant = await createParticipant({
    name,
    email,
    phone: phone ?? null,
  });

  return participant;
}

async function getParticipantByIdService(id) {
  const numericId = Number(id);
  if (isNaN(numericId)) {
    const err = new Error('Invalid participant id');
    err.status = 400;
    throw err;
  }

  const participant = await getParticipantById(numericId);
  if (!participant) {
    const err = new Error('Participant not found');
    err.status = 404;
    throw err;
  }

  return participant;
}

async function listParticipantsService() {
  return listParticipants();
}

async function updateParticipantService(id, payload) {
  const numericId = Number(id);
  if (isNaN(numericId)) {
    const err = new Error('Invalid participant id');
    err.status = 400;
    throw err;
  }

  const dataToUpdate = {};

  if (payload.name !== undefined) {
    validateName(payload.name);
    dataToUpdate.name = payload.name;
  }

  if (payload.email !== undefined) {
    validateEmail(payload.email);

    const existing = await getParticipantByEmail(payload.email);
    if (existing && existing.id !== numericId) {
      const err = new Error('Another participant with this email already exists');
      err.status = 409;
      throw err;
    }

    dataToUpdate.email = payload.email;
  }

  if (payload.phone !== undefined) {
    dataToUpdate.phone = payload.phone;
  }

  try {
    const updated = await updateParticipant(numericId, dataToUpdate);
    return updated;
  } catch (error) {
    if (error.code === 'P2025') {
      const err = new Error('Participant not found');
      err.status = 404;
      throw err;
    }
    throw error;
  }
}

async function deleteParticipantService(id) {
  const numericId = Number(id);
  if (isNaN(numericId)) {
    const err = new Error('Invalid participant id');
    err.status = 400;
    throw err;
  }

  try {
    await deleteParticipant(numericId);
  } catch (error) {
    if (error.code === 'P2025') {
      const err = new Error('Participant not found');
      err.status = 404;
      throw err;
    }
    throw error;
  }
}

module.exports = {
  createParticipantService,
  getParticipantByIdService,
  listParticipantsService,
  updateParticipantService,
  deleteParticipantService,
};
