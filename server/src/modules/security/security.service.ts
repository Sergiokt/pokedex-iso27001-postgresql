import { query } from '../../db/connection';
import { checkPasswordStrength } from '../../utils/crypto';

export class SecurityService {
  /**
   * Obtiene logs de auditoría con paginación y filtros (ISO 27001 A.8.15)
   */
  static async getAuditLogs({
    status,
    action,
    limit = 50,
    offset = 0,
  }: {
    status?: string;
    action?: string;
    limit?: number;
    offset?: number;
  }) {
    const conditions: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (status && status !== 'ALL') {
      conditions.push(`status = $${paramIndex++}`);
      params.push(status);
    }

    if (action && action !== 'ALL') {
      conditions.push(`action = $${paramIndex++}`);
      params.push(action);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    params.push(limit);
    const limitIndex = paramIndex++;
    params.push(offset);
    const offsetIndex = paramIndex++;

    const logsResult = await query(
      `SELECT id, user_id, username, action, ip_address, user_agent, status, details, timestamp
       FROM audit_logs
       ${whereClause}
       ORDER BY timestamp DESC
       LIMIT $${limitIndex} OFFSET $${offsetIndex};`,
      params
    );

    // Conteo total para paginación
    const countParams = params.slice(0, conditions.length);
    const countResult = await query(
      `SELECT COUNT(*) as total FROM audit_logs ${whereClause};`,
      countParams
    );

    return {
      logs: logsResult.rows,
      total: parseInt(countResult.rows[0]?.total || '0', 10),
      limit,
      offset,
    };
  }

  /**
   * Resumen y estado de cumplimiento ISO/IEC 27001 de la plataforma
   */
  static async getSecurityOverview() {
    const totalUsers = await query(`SELECT COUNT(*) as count FROM users;`);
    const lockedUsers = await query(`SELECT COUNT(*) as count FROM users WHERE locked_until > CURRENT_TIMESTAMP;`);
    const totalAuditEvents = await query(`SELECT COUNT(*) as count FROM audit_logs;`);
    const criticalEvents = await query(`SELECT COUNT(*) as count FROM audit_logs WHERE status = 'CRITICAL';`);

    const recentCritical = await query(
      `SELECT id, username, action, ip_address, details, timestamp
       FROM audit_logs
       WHERE status = 'CRITICAL'
       ORDER BY timestamp DESC
       LIMIT 5;`
    );

    return {
      metrics: {
        totalRegisteredUsers: parseInt(totalUsers.rows[0]?.count || '0', 10),
        currentlyLockedAccounts: parseInt(lockedUsers.rows[0]?.count || '0', 10),
        totalAuditLogsRecorded: parseInt(totalAuditEvents.rows[0]?.count || '0', 10),
        criticalAlertsDetected: parseInt(criticalEvents.rows[0]?.count || '0', 10),
      },
      iso27001Controls: [
        {
          control: 'A.5.15 & A.8.20',
          name: 'Control de Acceso y Redes',
          status: 'IMPLEMENTADO',
          description: 'Control RBAC en backend, validación estricta de JWT y cookies HttpOnly.',
        },
        {
          control: 'A.8.24',
          name: 'Uso de Criptografía',
          status: 'IMPLEMENTADO',
          description: 'Hashing Bcrypt factor 12 con salt de 128-bit, resistencia a timing attacks.',
        },
        {
          control: 'A.8.5',
          name: 'Autenticación Segura',
          status: 'IMPLEMENTADO',
          description: 'Bloqueo tras 5 intentos fallidos (15 min) y Rate Limiting por IP.',
        },
        {
          control: 'A.8.15',
          name: 'Registro y Monitoreo (Logging)',
          status: 'IMPLEMENTADO',
          description: 'Trazabilidad inmutable en PostgreSQL sin almacenamiento de contraseñas.',
        },
        {
          control: 'A.8.28',
          name: 'Codificación Segura',
          status: 'IMPLEMENTADO',
          description: 'Prevención SQLi con consultas parametrizadas, esquemas Zod y Helmet.',
        },
        {
          control: 'A.8.12',
          name: 'Prevención de Fuga de Datos',
          status: 'IMPLEMENTADO',
          description: 'Sanitización de respuestas API y protección de hashes sensibles.',
        },
      ],
      recentAlerts: recentCritical.rows,
    };
  }

  /**
   * Evaluación de contraseña en tiempo real para feedback al usuario
   */
  static evaluatePassword(password: string) {
    return checkPasswordStrength(password);
  }
}
