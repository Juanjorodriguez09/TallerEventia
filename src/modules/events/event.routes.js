const express = require('express');
const {
  createEventHandler,
  getEventByIdHandler,
  listEventsHandler,
  updateEventHandler,
  deleteEventHandler,
} = require('./event.controller');

const router = express.Router();

// POST /events
router.post('/', createEventHandler);

// GET /events
router.get('/', listEventsHandler);

// GET /events/:id
router.get('/:id', getEventByIdHandler);

// PUT /events/:id
router.put('/:id', updateEventHandler);

// DELETE /events/:id
router.delete('/:id', deleteEventHandler);

module.exports = router;
