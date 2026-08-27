import { Request, Response, NextFunction } from 'express';
import { SecurityService } from './security.service';
import { AuthenticatedRequest } from '../../middleware/authGuard';
import { logAuditEvent } from '../../middleware/auditLogger';

export class SecurityController {
  static async getAuditLogs(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const status = typeof req.query.status === 'string' ? req.query.status : undefined;
      const action = typeof req.query.action === 'string' ? req.query.action : undefined;
      const limit = typeof req.query.limit === 'string' ? parseInt(req.query.limit, 10) : 50;
      const offset = typeof req.query.offset === 'string' ? parseInt(req.query.offset, 10) : 0;

      const data = await SecurityService.getAuditLogs({ status, action, limit, offset });

      // Registrar auditoría de que se visualizó el registro de auditoría
      if (req.user) {
        await logAuditEvent({
          req,
          action: 'SECURITY_LOGS_VIEW',
          status: 'INFO',
          userId: req.user.id,
          username: req.user.username,
          details: { query: { status, action, limit, offset } },
        });
      }

      return res.status(200).json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getOverview(req: Request, res: Response, next: NextFunction) {
    try {
      const overview = await SecurityService.getSecurityOverview();
      return res.status(200).json({
        success: true,
        data: overview,
      });
    } catch (error) {
      next(error);
    }
  }

  static async checkPassword(req: Request, res: Response) {
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const evaluation = SecurityService.evaluatePassword(password);
    return res.status(200).json({
      success: true,
      data: evaluation,
    });
  }
}
