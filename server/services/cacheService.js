/**
 * Cache Service — Redis client for caching predictions and scores
 */
const { createClient } = require("redis");

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

let client = null;
let isConnected = false;

async function getClient() {
  if (client && isConnected) return client;
  try {
    client = createClient({ url: REDIS_URL });
    client.on("error", (err) => {
      console.warn("Redis error:", err.message);
      isConnected = false;
    });
    await client.connect();
    isConnected = true;
    return client;
  } catch (err) {
    console.warn("Redis not available:", err.message);
    isConnected = false;
    return null;
  }
}

const cacheService = {
  async get(key) {
    try {
      const c = await getClient();
      if (!c) return null;
      const val = await c.get(key);
      return val ? JSON.parse(val) : null;
    } catch { return null; }
  },

  async set(key, value, ttlSeconds = 300) {
    try {
      const c = await getClient();
      if (!c) return;
      await c.set(key, JSON.stringify(value), { EX: ttlSeconds });
    } catch { /* silently fail */ }
  },

  async del(key) {
    try {
      const c = await getClient();
      if (!c) return;
      await c.del(key);
    } catch { /* silently fail */ }
  },
};

module.exports = cacheService;
