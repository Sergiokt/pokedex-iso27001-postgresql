import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import { generalLimiter } from './middleware/rateLimiter';
import { errorHandler } from './middleware/errorHandler';

// Importación de rutas
import authRoutes from './modules/auth/auth.routes';
import securityRoutes from './modules/security/security.routes';
import pokemonRoutes from './modules/pokemon/pokemon.routes';
import favoritesRoutes from './modules/favorites/favorites.routes';

const app = express();

// 1. Cabeceras de seguridad HTTP de nivel bancario (ISO 27001 A.8.28)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https://raw.githubusercontent.com', 'https://pokeapi.co'],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        connectSrc: ["'self'", 'https://pokeapi.co'],
      },
    },
    crossOriginEmbedderPolicy: false,
    hidePoweredBy: true, // Ocultar que el servidor corre Express
  })
);

// 2. CORS restrictivo con credenciales para Cookies HttpOnly
app.use(
  cors({
    origin: [env.CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// 3. Limitación de tamaño de payload para prevenir ataques DoS por desbordamiento de memoria
app.use(express.json({ limit: '50kb' }));
app.use(express.urlencoded({ extended: true, limit: '50kb' }));

// 4. Analizador de cookies seguras
app.use(cookieParser(env.COOKIE_SECRET));

// 5. Rate Limiting general para la API
app.use('/api', generalLimiter);

// 6. Endpoint de verificación de estado y salud (Health Check)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'HEALTHY',
    service: 'Pokédex ISO 27001 Secure API',
    timestamp: new Date().toISOString(),
    environment: env.NODE_ENV,
    iso27001Compliant: true,
  });
});

// 7. Registro de módulos de la aplicación
app.use('/api/auth', authRoutes);
app.use('/api/security', securityRoutes);
app.use('/api/pokemon', pokemonRoutes);
app.use('/api/favorites', favoritesRoutes);

// 8. Manejo de rutas inexistentes (404 seguro)
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'El endpoint solicitado no existe o no está autorizado.',
  });
});

// 9. Manejador centralizado de errores
app.use(errorHandler);

export default app;
