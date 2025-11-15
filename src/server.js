// src/server.js
const { createApp } = require('./api');
const env = require('./shared/config/env');
const { connectRedis } = require('./shared/cache/redisClient');

const app = createApp();
const port = env.PORT;

async function startServer() {
  try {
    // Intentar conectar a Redis pero NO tumbar el servidor si falla
    try {
      await connectRedis();
      console.log('Connected to Redis');
    } catch (error) {
      console.warn(
        'No se pudo conectar a Redis, el servidor seguirá sin caché:',
        error.message
      );
    }

    app.listen(port, () => {
      console.log(`Eventia Core API escuchando en el puerto ${port}`);
    });
  } catch (error) {
    console.error('Error al iniciar el servidor:', error);
    process.exit(1);
  }
}

startServer();
