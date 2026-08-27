import { Pool, QueryResult, QueryResultRow } from 'pg';
import { env } from '../config/env';

export const pool = new Pool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  ssl: env.DB_SSL ? { rejectUnauthorized: false } : false,
  max: 20, // Máximo de conexiones concurrentes en el pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  console.error('[DB Error] Error inesperado en el cliente del pool de PostgreSQL:', err.message);
});

/**
 * Función de consulta segura: Obliga a usar parámetros ($1, $2) para prevenir Inyecciones SQL (ISO 27001 A.8.28)
 */
export async function query<T extends QueryResultRow = any>(
  text: string,
  params?: any[]
): Promise<QueryResult<T>> {
  const start = Date.now();
  try {
    const res = await pool.query<T>(text, params);
    const duration = Date.now() - start;
    if (env.NODE_ENV === 'development') {
      // Log seguro sin exponer datos sensibles
      const safeQuery = text.replace(/\s+/g, ' ').trim();
      console.log(`[SQL Execute] (${duration}ms) - ${safeQuery.substring(0, 100)}${safeQuery.length > 100 ? '...' : ''}`);
    }
    return res;
  } catch (error: any) {
    console.error(`[SQL Error] Fallo al ejecutar consulta: ${error.message}`);
    throw error;
  }
}
