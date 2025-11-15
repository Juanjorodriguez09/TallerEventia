// src/api.js
const express = require('express');
const cors = require('cors');

const env = require('./shared/config/env');
const errorMiddleware = require('./shared/http/errorMiddleware');
const notFoundMiddleware = require('./shared/http/notFoundMiddleware');

const eventRoutes = require('./modules/events/event.routes');
const participantRoutes = require('./modules/participants/participant.routes');
// 👉 nuevo:
const attendanceRoutes = require('./modules/attendance/attendance.routes');

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      uptime: process.uptime(),
      env: env.NODE_ENV,
    });
  });

  app.use('/events', eventRoutes);
  app.use('/participants', participantRoutes);
  // 👉 montar asistencia
  app.use('/attendance', attendanceRoutes);

  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
}

module.exports = { createApp };
