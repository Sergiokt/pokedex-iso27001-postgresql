import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { env } from '../config/env';

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  // Manejo de errores de validación de Zod
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      error: 'Error de validación de datos',
      details: err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
  }

  // Errores de Base de Datos PostgreSQL
  if (err.code && typeof err.code === 'string') {
    // 23505 = Unique violation (e.g. duplicate username or email)
    if (err.code === '23505') {
      let field = 'campo único';
      if (err.detail?.includes('username')) field = 'nombre de usuario';
      if (err.detail?.includes('email')) field = 'correo electrónico';
      if (err.detail?.includes('unique_user_pokemon')) field = 'Pokémon ya agregado a favoritos';

      return res.status(409).json({
        success: false,
        error: `El ${field} ya se encuentra registrado.`,
      });
    }

    // 23503 = Foreign key violation
    if (err.code === '23503') {
      return res.status(400).json({
        success: false,
        error: 'El recurso referenciado no existe.',
      });
    }
  }

  // Log interno de seguridad con timestamp
  console.error(`[ERROR CRÍTICO] [${new Date().toISOString()}] ${req.method} ${req.originalUrl}:`, err);

  // Respuesta sanitizada (ISO 27001 A.8.12: Nunca exponer detalles de infraestructura ni trazas de código)
  return res.status(err.status || 500).json({
    success: false,
    error: err.status ? err.message : 'Ha ocurrido un error interno en el servidor. Por favor intente más tarde.',
    ...(env.NODE_ENV === 'development' && { devMessage: err.message }),
  });
}
