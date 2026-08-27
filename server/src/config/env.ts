import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default('5000').transform((v) => parseInt(v, 10)),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  CLIENT_URL: z.string().default('http://localhost:5173'),

  DB_HOST: z.string().default('localhost'),
  DB_PORT: z.string().default('5432').transform((v) => parseInt(v, 10)),
  DB_USER: z.string().default('postgres'),
  DB_PASSWORD: z.string().default('postgres'),
  DB_NAME: z.string().default('pokedex_db'),
  DB_SSL: z.string().default('false').transform((v) => v === 'true'),

  JWT_SECRET: z.string().min(16, 'JWT_SECRET debe tener al menos 16 caracteres para cumplir con ISO 27001'),
  JWT_EXPIRES_IN: z.string().default('1h'),
  COOKIE_SECRET: z.string().default('secure_pokedex_cookie_signing_secret_9981'),
  MAX_LOGIN_ATTEMPTS: z.string().default('5').transform((v) => parseInt(v, 10)),
  LOCKOUT_TIME_MINUTES: z.string().default('15').transform((v) => parseInt(v, 10)),
});

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  console.error('❌ Error de validación en variables de entorno (ISO 27001):', _env.error.format());
  process.exit(1);
}

export const env = _env.data;
