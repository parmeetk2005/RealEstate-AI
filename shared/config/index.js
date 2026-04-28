/**
 * Shared configuration — loaded from environment variables
 */
const config = {
  db: {
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "5432"),
    name: process.env.DB_NAME || "realestate_ai",
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "postgres",
  },
  redis: {
    url: process.env.REDIS_URL || "redis://localhost:6379",
  },
  server: {
    port: parseInt(process.env.SERVER_PORT || "5001"),
    clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  },
  ml: {
    url: process.env.ML_SERVICE_URL || "http://localhost:8000",
  },
  jwt: {
    secret: process.env.JWT_SECRET || "real-estate-ai-jwt-secret-key-2025-hackathon",
    expiresIn: process.env.JWT_EXPIRES_IN || "24h",
  },
};

module.exports = config;
