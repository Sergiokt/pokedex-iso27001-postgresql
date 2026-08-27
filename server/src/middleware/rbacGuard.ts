import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './authGuard';
import { logAuditEvent } from './auditLogger';

export function requireRole(...allowedRoles: Array<'user' | 'admin' | 'auditor'>) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Autenticación requerida para acceder a este recurso.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      logAuditEvent({
        req,
        action: 'AUTH_UNAUTHORIZED_ATTEMPT',
        status: 'CRITICAL',
        userId: req.user.id,
        username: req.user.username,
        details: {
          attemptedEndpoint: req.originalUrl,
          requiredRoles: allowedRoles,
          actualRole: req.user.role,
        },
      });

      return res.status(403).json({
        success: false,
        error: 'Acceso Denegado: No cuenta con los privilegios requeridos (Control de Acceso ISO 27001).',
      });
    }

    next();
  };
}
