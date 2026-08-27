import { Request } from 'express';
import { query } from '../../db/connection';
import { hashPassword, verifyPassword, inspectHash, checkPasswordStrength } from '../../utils/crypto';
import { generateToken, TokenPayload } from '../../utils/jwt';
import { logAuditEvent } from '../../middleware/auditLogger';
import { env } from '../../config/env';

export class AuthService {
  /**
   * Registro seguro de usuario con hashing robusto (ISO 27001 A.8.24)
   */
  static async register(username: string, email: string, password: string, req: Request) {
    // 1. Verificar si ya existe usuario o correo
    const existing = await query(
      `SELECT id, username, email FROM users WHERE username = $1 OR email = $2 LIMIT 1;`,
      [username, email]
    );

    if (existing.rows.length > 0) {
      const match = existing.rows[0];
      const conflictField = match.username.toLowerCase() === username.toLowerCase() ? 'nombre de usuario' : 'correo electrónico';
      throw { status: 409, message: `El ${conflictField} ya está en uso.` };
    }

    // 2. Generar Hash Criptográfico
    const passwordHash = await hashPassword(password);

    // 3. Insertar usuario en PostgreSQL mediante consulta parametrizada
    const result = await query(
      `INSERT INTO users (username, email, password_hash, role)
       VALUES ($1, $2, $3, 'user')
       RETURNING id, username, email, role, created_at, last_password_change;`,
      [username, email, passwordHash]
    );

    const newUser = result.rows[0];

    // 4. Registrar evento de auditoría
    await logAuditEvent({
      req,
      action: 'AUTH_REGISTER',
      status: 'SUCCESS',
      userId: newUser.id,
      username: newUser.username,
      details: { email: newUser.email, role: newUser.role },
    });

    const tokenPayload: TokenPayload = {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      role: newUser.role,
    };

    const token = generateToken(tokenPayload);

    return {
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
        createdAt: newUser.created_at,
        lastPasswordChange: newUser.last_password_change,
      },
      token,
    };
  }

  /**
   * Autenticación con defensa contra ataques de fuerza bruta y bloqueo de cuenta (ISO 27001 A.8.5)
   */
  static async login(usernameOrEmail: string, password: string, req: Request) {
    // 1. Buscar usuario por username o email de forma parametrizada
    const result = await query(
      `SELECT id, username, email, password_hash, role, failed_login_attempts, locked_until, created_at, last_password_change
       FROM users
       WHERE username = $1 OR email = $1
       LIMIT 1;`,
      [usernameOrEmail]
    );

    if (result.rows.length === 0) {
      // Registrar intento fallido para usuario inexistente
      await logAuditEvent({
        req,
        action: 'AUTH_LOGIN_FAILED',
        status: 'WARNING',
        details: { attemptedUser: usernameOrEmail, reason: 'Usuario no encontrado' },
      });

      // Retornar mensaje genérico para evitar enumeración de usuarios (ISO 27001 A.8.12)
      throw { status: 401, message: 'Credenciales inválidas. Por favor verifique sus datos.' };
    }

    const user = result.rows[0];

    // 2. Verificar si la cuenta está actualmente bloqueada (Account Lockout)
    if (user.locked_until && new Date(user.locked_until) > new Date()) {
      const minutesRemaining = Math.ceil((new Date(user.locked_until).getTime() - Date.now()) / (60 * 1000));
      
      await logAuditEvent({
        req,
        action: 'AUTH_LOGIN_FAILED',
        status: 'CRITICAL',
        userId: user.id,
        username: user.username,
        details: { reason: 'Intento de acceso a cuenta bloqueada por fuerza bruta', minutesRemaining },
      });

      throw {
        status: 423,
        message: `Cuenta bloqueada temporalmente por múltiples intentos fallidos. Intente en ${minutesRemaining} minuto(s).`,
      };
    }

    // 3. Verificar contraseña contra el hash
    const isValid = await verifyPassword(password, user.password_hash);

    if (!isValid) {
      const newFailedAttempts = (user.failed_login_attempts || 0) + 1;
      let shouldLock = false;
      let lockoutDate: Date | null = null;

      if (newFailedAttempts >= env.MAX_LOGIN_ATTEMPTS) {
        shouldLock = true;
        lockoutDate = new Date(Date.now() + env.LOCKOUT_TIME_MINUTES * 60 * 1000);
      }

      // Actualizar intentos fallidos y bloqueo en PostgreSQL
      await query(
        `UPDATE users
         SET failed_login_attempts = $1,
             locked_until = $2,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $3;`,
        [newFailedAttempts, lockoutDate, user.id]
      );

      if (shouldLock) {
        await logAuditEvent({
          req,
          action: 'AUTH_ACCOUNT_LOCKED',
          status: 'CRITICAL',
          userId: user.id,
          username: user.username,
          details: {
            failedAttempts: newFailedAttempts,
            lockedUntil: lockoutDate?.toISOString(),
          },
        });

        throw {
          status: 423,
          message: `Demasiados intentos fallidos. Cuenta bloqueada por ${env.LOCKOUT_TIME_MINUTES} minutos por políticas de seguridad ISO 27001.`,
        };
      }

      await logAuditEvent({
        req,
        action: 'AUTH_LOGIN_FAILED',
        status: 'WARNING',
        userId: user.id,
        username: user.username,
        details: { failedAttempts: newFailedAttempts, remainingAttempts: env.MAX_LOGIN_ATTEMPTS - newFailedAttempts },
      });

      throw {
        status: 401,
        message: `Credenciales inválidas. Intentos restantes antes del bloqueo: ${env.MAX_LOGIN_ATTEMPTS - newFailedAttempts}`,
      };
    }

    // 4. Login exitoso: Resetear contador de fallos
    await query(
      `UPDATE users
       SET failed_login_attempts = 0,
           locked_until = NULL,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1;`,
      [user.id]
    );

    // 5. Registrar evento de auditoría de éxito
    await logAuditEvent({
      req,
      action: 'AUTH_LOGIN_SUCCESS',
      status: 'SUCCESS',
      userId: user.id,
      username: user.username,
      details: { role: user.role },
    });

    const tokenPayload: TokenPayload = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    };

    const token = generateToken(tokenPayload);

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: user.created_at,
        lastPasswordChange: user.last_password_change,
      },
      token,
    };
  }

  /**
   * Cambio seguro de contraseña con validación de política ISO 27001
   */
  static async changePassword(userId: string, currentPassword: string, newPassword: string, req: Request) {
    const result = await query(
      `SELECT id, username, email, password_hash FROM users WHERE id = $1 LIMIT 1;`,
      [userId]
    );

    if (result.rows.length === 0) {
      throw { status: 404, message: 'Usuario no encontrado.' };
    }

    const user = result.rows[0];

    const isCurrentValid = await verifyPassword(currentPassword, user.password_hash);
    if (!isCurrentValid) {
      await logAuditEvent({
        req,
        action: 'AUTH_PASSWORD_CHANGE',
        status: 'WARNING',
        userId: user.id,
        username: user.username,
        details: { reason: 'Contraseña actual incorrecta' },
      });
      throw { status: 400, message: 'La contraseña actual no coincide.' };
    }

    // Generar nuevo hash
    const newPasswordHash = await hashPassword(newPassword);

    await query(
      `UPDATE users
       SET password_hash = $1,
           last_password_change = CURRENT_TIMESTAMP,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2;`,
      [newPasswordHash, userId]
    );

    await logAuditEvent({
      req,
      action: 'AUTH_PASSWORD_CHANGE',
      status: 'SUCCESS',
      userId: user.id,
      username: user.username,
      details: { message: 'Contraseña actualizada con éxito' },
    });

    return { message: 'Contraseña actualizada correctamente bajo normas ISO 27001.' };
  }

  /**
   * Obtiene información detallada del estado criptográfico y de seguridad de la cuenta
   */
  static async getAccountSecurityDetails(userId: string) {
    const result = await query(
      `SELECT id, username, email, role, password_hash, failed_login_attempts, locked_until, last_password_change, created_at
       FROM users
       WHERE id = $1
       LIMIT 1;`,
      [userId]
    );

    if (result.rows.length === 0) {
      throw { status: 404, message: 'Usuario no encontrado.' };
    }

    const user = result.rows[0];
    const hashInfo = inspectHash(user.password_hash);

    // Obtener los últimos 5 eventos de auditoría del usuario
    const auditLogs = await query(
      `SELECT action, ip_address, user_agent, status, details, timestamp
       FROM audit_logs
       WHERE user_id = $1
       ORDER BY timestamp DESC
       LIMIT 10;`,
      [userId]
    );

    return {
      profile: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: user.created_at,
        lastPasswordChange: user.last_password_change,
        failedAttempts: user.failed_login_attempts,
        isLocked: !!(user.locked_until && new Date(user.locked_until) > new Date()),
      },
      cryptography: {
        algorithm: hashInfo.algorithm,
        costFactor: hashInfo.costFactor,
        saltLength: `${hashInfo.saltLength * 8} bits (Criptográficamente Seguro)`,
        hashPreview: hashInfo.hashPreview,
        isIso27001Compliant: hashInfo.isCompliant,
        standard: 'ISO/IEC 27001:2022 - Control A.8.24',
      },
      recentActivity: auditLogs.rows,
    };
  }
}
