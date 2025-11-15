// src/modules/attendance/attendance.routes.js
const express = require('express');
const {
  registerAttendanceHandler,
  listAttendanceByEventHandler,
  getEventStatsHandler,
} = require('./attendance.controller');

const router = express.Router();

// POST /attendance
router.post('/', registerAttendanceHandler);

// GET /attendance/event/:eventId
router.get('/event/:eventId', listAttendanceByEventHandler);

// GET /attendance/event/:eventId/stats
router.get('/event/:eventId/stats', getEventStatsHandler);

module.exports = router;
