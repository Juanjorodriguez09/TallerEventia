const { createClient } = require('redis');
const env = require('../config/env');

const redis = createClient({
  url: env.REDIS_URL,
});

redis.on('error', (err) => {
  console.error('Redis error:', err);
});

async function connectRedis() {
  if (!redis.isOpen) {
    await redis.connect();
    console.log('Connected to Redis');
  }
}

// Helper: obtener JSON desde Redis
async function getJson(key) {
  if (!redis.isOpen) return null;
  const value = await redis.get(key);
  if (!value) return null;

  try {
    return JSON.parse(value);
  } catch (error) {
    console.warn('Error parsing JSON from Redis for key', key, error.message);
    return null;
  }
}

// Helper: guardar JSON con TTL en segundos
async function setJson(key, data, ttlSeconds = 60) {
  if (!redis.isOpen) return;
  const value = JSON.stringify(data);
  await redis.set(key, value, { EX: ttlSeconds });
}

// Helper: eliminar clave
async function delKey(key) {
  if (!redis.isOpen) return;
  await redis.del(key);
}

module.exports = {
  redis,
  connectRedis,
  getJson,
  setJson,
  delKey,
};
