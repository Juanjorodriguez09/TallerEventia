const express = require('express');
const {
  createParticipantHandler,
  getParticipantByIdHandler,
  listParticipantsHandler,
  updateParticipantHandler,
  deleteParticipantHandler,
} = require('./participant.controller');

const router = express.Router();

// POST /participants
router.post('/', createParticipantHandler);

// GET /participants
router.get('/', listParticipantsHandler);

// GET /participants/:id
router.get('/:id', getParticipantByIdHandler);

// PUT /participants/:id
router.put('/:id', updateParticipantHandler);

// DELETE /participants/:id
router.delete('/:id', deleteParticipantHandler);

module.exports = router;
