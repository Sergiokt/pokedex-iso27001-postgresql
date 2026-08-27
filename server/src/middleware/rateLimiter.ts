import rateLimit from 'express-rate-limit';

// Limitador global para peticiones generales de la API (100 peticiones por ventana de 15 minutos)
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 150,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Demasiadas solicitudes desde esta dirección IP. Intente nuevamente en 15 minutos (ISO 27001 Rate Limit).',
  },
});

// Limitador estricto para endpoints de autenticación (/login, /register) - Prevención de Fuerza Bruta (ISO 27001 A.8.5)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15, // Máximo 15 intentos por 15 minutos por IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Límite de intentos de autenticación alcanzado para esta IP. Por seguridad, intente más tarde.',
  },
});

// Limitador para operaciones criptográficas sensibles (/change-password)
export const sensitiveLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Límite de operaciones sensibles alcanzado. Intente nuevamente más tarde.',
  },
});
