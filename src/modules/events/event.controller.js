const {
  createEventService,
  getEventByIdService,
  listEventsService,
  updateEventService,
  deleteEventService,
} = require('./event.service');

async function createEventHandler(req, res, next) {
  try {
    const event = await createEventService(req.body);
    res.status(201).json(event);
  } catch (error) {
    next(error);
  }
}

async function getEventByIdHandler(req, res, next) {
  try {
    const event = await getEventByIdService(req.params.id);
    res.json(event);
  } catch (error) {
    next(error);
  }
}

async function listEventsHandler(req, res, next) {
  try {
    const events = await listEventsService();
    res.json(events);
  } catch (error) {
    next(error);
  }
}

async function updateEventHandler(req, res, next) {
  try {
    const event = await updateEventService(req.params.id, req.body);
    res.json(event);
  } catch (error) {
    next(error);
  }
}

async function deleteEventHandler(req, res, next) {
  try {
    await deleteEventService(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createEventHandler,
  getEventByIdHandler,
  listEventsHandler,
  updateEventHandler,
  deleteEventHandler,
};
