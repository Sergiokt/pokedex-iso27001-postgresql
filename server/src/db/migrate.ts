import { Client } from 'pg';
import { env } from '../config/env';

export async function runMigrations() {
  console.log('🚀 Iniciando proceso de migración de base de datos (ISO 27001 Compliance)...');

  // Paso 1: Asegurar que la base de datos pokedex_db existe conectando a postgres default
  const rootClient = new Client({
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: 'postgres',
    ssl: env.DB_SSL ? { rejectUnauthorized: false } : false,
  });

  try {
    await rootClient.connect();
    const checkDb = await rootClient.query(
      `SELECT 1 FROM pg_database WHERE datname = $1;`,
      [env.DB_NAME]
    );

    if (checkDb.rowCount === 0) {
      console.log(`📦 Creando base de datos "${env.DB_NAME}"...`);
      // CREATE DATABASE no admite placeholders parametrizados en Postgres, por lo que sanitizamos estrictamente
      const safeDbName = env.DB_NAME.replace(/[^a-zA-Z0-9_]/g, '');
      await rootClient.query(`CREATE DATABASE ${safeDbName};`);
      console.log(`✅ Base de datos "${safeDbName}" creada exitosamente.`);
    } else {
      console.log(`ℹ️ La base de datos "${env.DB_NAME}" ya existe.`);
    }
  } catch (err: any) {
    console.warn(`[Aviso Base de Datos] No se pudo verificar/crear DB desde root: ${err.message}. Intentando conectar directamente a "${env.DB_NAME}"...`);
  } finally {
    try { await rootClient.end(); } catch {}
  }

  // Paso 2: Conectar a la base de datos de la aplicación y crear tablas e índices
  const appClient = new Client({
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    ssl: env.DB_SSL ? { rejectUnauthorized: false } : false,
  });

  try {
    await appClient.connect();
    console.log(`🔗 Conectado a "${env.DB_NAME}". Aplicando esquema seguro...`);

    // Extensión para UUIDs seguros
    await appClient.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);

    // 1. Tabla Users (Control ISO 27001 A.8.5 & A.8.24)
    await appClient.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(20) NOT NULL DEFAULT 'user',
        failed_login_attempts INT NOT NULL DEFAULT 0,
        locked_until TIMESTAMP WITH TIME ZONE NULL,
        last_password_change TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 2. Tabla Audit Logs (Control ISO 27001 A.8.15 - Inmutable)
    await appClient.query(`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE SET NULL,
        username VARCHAR(50) NULL,
        action VARCHAR(100) NOT NULL,
        ip_address VARCHAR(45) NOT NULL,
        user_agent TEXT NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'INFO', -- 'SUCCESS', 'INFO', 'WARNING', 'CRITICAL'
        details JSONB NULL,
        timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 3. Tabla User Favorites
    await appClient.query(`
      CREATE TABLE IF NOT EXISTS user_favorites (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        pokemon_id INT NOT NULL,
        pokemon_name VARCHAR(100) NOT NULL,
        pokemon_image TEXT NOT NULL,
        pokemon_types TEXT[] NOT NULL DEFAULT '{}',
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT unique_user_pokemon UNIQUE (user_id, pokemon_id)
      );
    `);

    // 4. Tabla User Teams
    await appClient.query(`
      CREATE TABLE IF NOT EXISTS user_teams (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        team_name VARCHAR(100) NOT NULL,
        pokemon_members JSONB NOT NULL DEFAULT '[]'::jsonb,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Índices para optimización y consultas seguras
    await appClient.query(`
      CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
      CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp DESC);
      CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
      CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON user_favorites(user_id);
      CREATE INDEX IF NOT EXISTS idx_teams_user_id ON user_teams(user_id);
    `);

    console.log('✅ Migraciones completadas con éxito.');
  } catch (err: any) {
    console.error('❌ Error durante la migración:', err.message);
    throw err;
  } finally {
    await appClient.end();
  }
}

if (require.main === module) {
  runMigrations()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}
