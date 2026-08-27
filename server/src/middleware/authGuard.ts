import { Request, Response, NextFunction } from 'express';
import { verifyToken, COOKIE_NAME, TokenPayload } from '../utils/jwt';
import { logAuditEvent } from './auditLogger';

export interface AuthenticatedRequest extends Request {
  user?: TokenPayload;
}

export function authGuard(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  // 1. Extraer token de cookie HttpOnly o del header Authorization Bearer
  let token = req.cookies?.[COOKIE_NAME];

  if (!token && req.headers.authorization) {
    const parts = req.headers.authorization.split(' ');
    if (parts.length === 2 && parts[0] === 'Bearer') {
      token = parts[1];
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Acceso no autorizado: Se requiere una sesión activa (Token ausente).',
    });
  }

  const payload = verifyToken(token);

  if (!payload) {
    // Registrar intento con token inválido o expirado
    logAuditEvent({
      req,
      action: 'AUTH_UNAUTHORIZED_ATTEMPT',
      status: 'WARNING',
      details: { reason: 'Token inválido o expirado' },
    });

    return res.status(401).json({
      success: false,
      error: 'Sesión expirada o token inválido. Por favor inicie sesión nuevamente.',
    });
  }

  req.user = payload;
  next();
}

/**
 * Middleware opcional para endpoints donde la sesión enriquece la respuesta pero no es obligatoria
 */
export function optionalAuthGuard(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  let token = req.cookies?.[COOKIE_NAME];
  if (!token && req.headers.authorization) {
    const parts = req.headers.authorization.split(' ');
    if (parts.length === 2 && parts[0] === 'Bearer') {
      token = parts[1];
    }
  }

  if (token) {
    const payload = verifyToken(token);
    if (payload) {
      req.user = payload;
    }
  }

  next();
}
