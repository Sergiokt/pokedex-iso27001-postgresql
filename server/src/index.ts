import app from './app';
import { env } from './config/env';
import { pool } from './db/connection';
import { runMigrations } from './db/migrate';
import { seedDatabase } from './db/seed';

async function bootstrap() {
  console.log('====================================================');
  console.log('🛡️  INICIANDO SERVIDOR POKÉDEX (ISO/IEC 27001 SECURE)');
  console.log('====================================================');

  try {
    // Probar conexión con PostgreSQL
    const client = await pool.connect();
    console.log(`✅ Conectado exitosamente a PostgreSQL en ${env.DB_HOST}:${env.DB_PORT}/${env.DB_NAME}`);
    client.release();

    // Ejecutar migraciones automáticas
    await runMigrations();

    // Ejecutar siembra de datos de prueba si es necesario
    await seedDatabase();
  } catch (err: any) {
    console.warn('⚠️ [AVISO DE BASE DE DATOS]: No se pudo conectar automáticamente a PostgreSQL.');
    console.warn(`Motivo: ${err.message}`);
    console.warn('💡 Revisa tu archivo "server/.env" con tu puerto y contraseña de PostgreSQL.');
    console.warn('   El servidor HTTP seguirá en ejecución para recibir tus peticiones.');
  }

  const server = app.listen(env.PORT, () => {
    console.log(`🚀 Servidor ejecutándose de forma segura en: http://localhost:${env.PORT}`);
    console.log(`🔒 Modo de seguridad: ${env.NODE_ENV.toUpperCase()} | Controles ISO 27001 Activos`);
    console.log(`🌐 Cliente permitido: ${env.CLIENT_URL}`);
  });

  // Manejo de apagado elegante (Graceful Shutdown)
  const shutdown = async () => {
    console.log('\n🛑 Recibida señal de apagado. Cerrando conexiones seguras...');
    server.close(async () => {
      await pool.end();
      console.log('🔒 Pool de PostgreSQL cerrado. Proceso finalizado.');
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap();
