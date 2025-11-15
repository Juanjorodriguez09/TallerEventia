// src/shared/http/errorMiddleware.js
function errorMiddleware(err, req, res, next) {
  console.error(err);

  const status = err.status || 500;
  const message = err.message || 'Internal server error';

  res.status(status).json({
    error: message,
  });
}

module.exports = errorMiddleware;
