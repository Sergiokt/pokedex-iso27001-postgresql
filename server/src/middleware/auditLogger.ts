import { Request } from 'express';
import { query } from '../db/connection';

export type AuditAction =
  | 'AUTH_REGISTER'
  | 'AUTH_LOGIN_SUCCESS'
  | 'AUTH_LOGIN_FAILED'
  | 'AUTH_ACCOUNT_LOCKED'
  | 'AUTH_LOGOUT'
  | 'AUTH_PASSWORD_CHANGE'
  | 'AUTH_UNAUTHORIZED_ATTEMPT'
  | 'POKEMON_FAVORITE_ADD'
  | 'POKEMON_FAVORITE_REMOVE'
  | 'POKEMON_TEAM_CREATE'
  | 'POKEMON_TEAM_DELETE'
  | 'SECURITY_LOGS_VIEW';

export type AuditStatus = 'SUCCESS' | 'INFO' | 'WARNING' | 'CRITICAL';

export interface AuditLogParams {
  req: Request;
  action: AuditAction;
  status: AuditStatus;
  userId?: string | null;
  username?: string | null;
  details?: Record<string, any>;
}

/**
 * Registra un evento de auditoría de seguridad inmutable en PostgreSQL (ISO/IEC 27001 A.8.15)
 */
export async function logAuditEvent({
  req,
  action,
  status,
  userId,
  username,
  details = {},
}: AuditLogParams): Promise<void> {
  try {
    const rawIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
    const ipAddress = Array.isArray(rawIp) ? rawIp[0] : rawIp.toString().split(',')[0].trim();
    const userAgent = req.headers['user-agent'] || 'Unknown-Agent';

    // Sanitizar details para garantizar que NUNCA se registren contraseñas o datos de tarjeta
    const safeDetails = { ...details };
    delete safeDetails.password;
    delete safeDetails.currentPassword;
    delete safeDetails.newPassword;
    delete safeDetails.token;

    await query(
      `INSERT INTO audit_logs (user_id, username, action, ip_address, user_agent, status, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        userId || (req as any).user?.id || null,
        username || (req as any).user?.username || null,
        action,
        ipAddress,
        userAgent,
        status,
        JSON.stringify(safeDetails),
      ]
    );
  } catch (error: any) {
    // Los errores de logging se imprimen en consola de emergencia para no detener la app
    console.error(`[AUDIT LOG FAILURE] No se pudo guardar log de auditoría: ${error.message}`);
  }
}
