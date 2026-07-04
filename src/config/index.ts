import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

function getRequired(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function getOptional(key: string, defaultValue?: string): string | undefined {
  return process.env[key] ?? defaultValue;
}

export const config = {
  env: getOptional('NODE_ENV', 'development'),
  port: parseInt(getOptional('PORT', '4000'), 10),
  host: getOptional('HOST', '0.0.0.0'),

  database: {
    url: getOptional('DATABASE_URL', 'postgresql://postgres:postgres@localhost:5432/lintlens'),
    poolSize: parseInt(getOptional('DB_POOL_SIZE', '10'), 10),
  },

  redis: {
    url: getOptional('REDIS_URL', 'redis://localhost:6379'),
    ttl: parseInt(getOptional('REDIS_TTL', '3600'), 10),
  },

  jwt: {
    secret: getRequired('JWT_SECRET'),
    expiresIn: getOptional('JWT_EXPIRES_IN', '7d'),
  },

  apiKey: {
    salt: getRequired('API_KEY_SALT'),
  },

  ml: {
    modelPath: getOptional('ML_MODEL_PATH', join(__dirname, '../../models/anti-patterns.onnx')),
    enabled: getOptional('ML_ENABLED', 'true') === 'true',
  },

  rateLimit: {
    maxRequests: parseInt(getOptional('RATE_LIMIT_MAX', '100'), 10),
    windowMs: parseInt(getOptional('RATE_LIMIT_WINDOW', '60000'), 10),
  },

  cors: {
    origin: getOptional('CORS_ORIGIN', '*'),
    credentials: getOptional('CORS_CREDENTIALS', 'true') === 'true',
  },

  log: {
    level: getOptional('LOG_LEVEL', 'info'),
    pretty: getOptional('LOG_PRETTY', 'true') === 'true',
  },

  docker: {
    registry: getOptional('DOCKER_REGISTRY', 'lintlens'),
  },
};

export type Config = typeof config;
