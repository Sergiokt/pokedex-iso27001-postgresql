import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';
import { registerSchema, loginSchema, changePasswordSchema } from '../../utils/validators';
import { setAuthCookie, clearAuthCookie } from '../../utils/jwt';
import { AuthenticatedRequest } from '../../middleware/authGuard';
import { logAuditEvent } from '../../middleware/auditLogger';

export class AuthController {
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = registerSchema.parse(req.body);
      const { user, token } = await AuthService.register(
        validatedData.username,
        validatedData.email,
        validatedData.password,
        req
      );

      setAuthCookie(res, token);

      return res.status(201).json({
        success: true,
        message: 'Usuario registrado exitosamente con hashing seguro ISO 27001.',
        user,
        token, // También se envía en el body para clientes sin cookies automáticas
      });
    } catch (error) {
      next(error);
    }
  }

  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = loginSchema.parse(req.body);
      const { user, token } = await AuthService.login(
        validatedData.usernameOrEmail,
        validatedData.password,
        req
      );

      setAuthCookie(res, token);

      return res.status(200).json({
        success: true,
        message: 'Sesión iniciada correctamente.',
        user,
        token,
      });
    } catch (error) {
      next(error);
    }
  }

  static async logout(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (req.user) {
        await logAuditEvent({
          req,
          action: 'AUTH_LOGOUT',
          status: 'INFO',
          userId: req.user.id,
          username: req.user.username,
        });
      }

      clearAuthCookie(res);

      return res.status(200).json({
        success: true,
        message: 'Sesión cerrada exitosamente.',
      });
    } catch (error) {
      next(error);
    }
  }

  static async getMe(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({ success: false, error: 'No autenticado' });
      }

      const securityDetails = await AuthService.getAccountSecurityDetails(req.user.id);

      return res.status(200).json({
        success: true,
        data: securityDetails,
      });
    } catch (error) {
      next(error);
    }
  }

  static async changePassword(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({ success: false, error: 'No autenticado' });
      }

      const validatedData = changePasswordSchema.parse(req.body);
      const result = await AuthService.changePassword(
        req.user.id,
        validatedData.currentPassword,
        validatedData.newPassword,
        req
      );

      return res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }
}
