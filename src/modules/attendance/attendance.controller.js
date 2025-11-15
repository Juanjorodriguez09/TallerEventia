// src/modules/attendance/attendance.controller.js
const {
  registerAttendanceService,
  listAttendanceByEventService,
  getEventAttendanceStatsService,
} = require('./attendance.service');

async function registerAttendanceHandler(req, res, next) {
  try {
    const attendance = await registerAttendanceService(req.body);
    res.status(201).json(attendance);
  } catch (error) {
    next(error);
  }
}

async function listAttendanceByEventHandler(req, res, next) {
  try {
    const { eventId } = req.params;
    const attendance = await listAttendanceByEventService(eventId);
    res.json(attendance);
  } catch (error) {
    next(error);
  }
}

async function getEventStatsHandler(req, res, next) {
  try {
    const { eventId } = req.params;
    const stats = await getEventAttendanceStatsService(eventId);
    res.json(stats);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  registerAttendanceHandler,
  listAttendanceByEventHandler,
  getEventStatsHandler,
};
