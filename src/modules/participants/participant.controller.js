const {
  createParticipantService,
  getParticipantByIdService,
  listParticipantsService,
  updateParticipantService,
  deleteParticipantService,
} = require('./participant.service');

async function createParticipantHandler(req, res, next) {
  try {
    const participant = await createParticipantService(req.body);
    res.status(201).json(participant);
  } catch (error) {
    next(error);
  }
}

async function getParticipantByIdHandler(req, res, next) {
  try {
    const participant = await getParticipantByIdService(req.params.id);
    res.json(participant);
  } catch (error) {
    next(error);
  }
}

async function listParticipantsHandler(req, res, next) {
  try {
    const participants = await listParticipantsService();
    res.json(participants);
  } catch (error) {
    next(error);
  }
}

async function updateParticipantHandler(req, res, next) {
  try {
    const participant = await updateParticipantService(
      req.params.id,
      req.body
    );
    res.json(participant);
  } catch (error) {
    next(error);
  }
}

async function deleteParticipantHandler(req, res, next) {
  try {
    await deleteParticipantService(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createParticipantHandler,
  getParticipantByIdHandler,
  listParticipantsHandler,
  updateParticipantHandler,
  deleteParticipantHandler,
};
