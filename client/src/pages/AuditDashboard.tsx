import React, { useState, useEffect } from 'react';
import { api, AuditLogItem } from '../services/api';
import { ShieldAlert, ShieldCheck, AlertOctagon, Activity, Filter, RefreshCw, Database } from 'lucide-react';

export const AuditDashboard: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [overview, setOverview] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [actionFilter, setActionFilter] = useState<string>('ALL');

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [overviewRes, logsRes] = await Promise.all([
        api.getSecurityOverview(),
        api.getAuditLogs({
          status: statusFilter,
          action: actionFilter,
          limit: 50,
        }),
      ]);

      if (overviewRes.success) {
        setOverview(overviewRes.data);
      }
      if (logsRes.success) {
        setLogs(logsRes.data.logs);
      }
    } catch (err) {
      console.error('Error al cargar panel de auditoría:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [statusFilter, actionFilter]);

  return (
    <main className="container" style={{ padding: '2rem 1.5rem 5rem 1.5rem' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '2rem',
        padding: '1.5rem 2rem',
        borderRadius: 'var(--radius-lg)',
        background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(245, 158, 11, 0.1) 100%)',
        border: '1px solid rgba(239, 68, 68, 0.3)',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.3rem' }}>
            <ShieldAlert size={26} color="#f87171" />
            <h1 style={{ fontSize: '2rem', color: '#fff' }}>
              Centro de Monitoreo & Auditoría ISO 27001
            </h1>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Vigilancia en tiempo real de eventos de seguridad, control de acceso y mitigación de amenazas.
          </p>
        </div>

        <button
          onClick={fetchData}
          style={{
            padding: '0.6rem 1rem',
            borderRadius: 'var(--radius-sm)',
            background: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            color: '#fff',
            fontSize: '0.85rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
          }}
        >
          <RefreshCw size={15} />
          Actualizar Registros
        </button>
      </div>

      {/* Metrics Grid */}
      {overview && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2rem',
        }}>
          <div className="glass-panel" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-subtle)', fontSize: '0.8rem', fontWeight: 600 }}>
              <span>Total Usuarios</span>
              <Database size={16} color="#3b82f6" />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', marginTop: '0.3rem' }}>
              {overview.metrics.totalRegisteredUsers}
            </div>
            <span style={{ fontSize: '0.72rem', color: '#38bdf8' }}>Cuentas Hasheadas con Bcrypt</span>
          </div>

          <div className="glass-panel" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-subtle)', fontSize: '0.8rem', fontWeight: 600 }}>
              <span>Eventos Registrados</span>
              <Activity size={16} color="#10b981" />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', marginTop: '0.3rem' }}>
              {overview.metrics.totalAuditLogsRecorded}
            </div>
            <span style={{ fontSize: '0.72rem', color: '#34d399' }}>PostgreSQL Audit Logs</span>
          </div>

          <div className="glass-panel" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-subtle)', fontSize: '0.8rem', fontWeight: 600 }}>
              <span>Cuentas Bloqueadas</span>
              <AlertOctagon size={16} color="#f59e0b" />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fbbf24', marginTop: '0.3rem' }}>
              {overview.metrics.currentlyLockedAccounts}
            </div>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-subtle)' }}>Protección Anti-Fuerza Bruta</span>
          </div>

          <div className="glass-panel" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-subtle)', fontSize: '0.8rem', fontWeight: 600 }}>
              <span>Alertas Críticas</span>
              <ShieldAlert size={16} color="#ef4444" />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#f87171', marginTop: '0.3rem' }}>
              {overview.metrics.criticalAlertsDetected}
            </div>
            <span style={{ fontSize: '0.72rem', color: '#f87171' }}>Intentos No Autorizados / Lockouts</span>
          </div>
        </div>
      )}

      {/* Filter Controls */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        marginBottom: '1.5rem',
        flexWrap: 'wrap',
        background: 'var(--bg-card)',
        padding: '1rem 1.25rem',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-glass)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          <Filter size={16} />
          <span>Filtrar por Severidad:</span>
        </div>

        {['ALL', 'CRITICAL', 'WARNING', 'SUCCESS', 'INFO'].map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            style={{
              padding: '0.35rem 0.8rem',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.78rem',
              fontWeight: 700,
              background: statusFilter === status ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.03)',
              color: statusFilter === status ? '#fff' : 'var(--text-subtle)',
              border: statusFilter === status ? '1px solid rgba(255,255,255,0.3)' : '1px solid transparent',
            }}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Audit Logs Table */}
      <section className="glass-panel" style={{ padding: '1.5rem' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', textAlign: 'left', color: 'var(--text-subtle)' }}>
                <th style={{ padding: '0.75rem' }}>Severidad</th>
                <th style={{ padding: '0.75rem' }}>Acción</th>
                <th style={{ padding: '0.75rem' }}>Usuario</th>
                <th style={{ padding: '0.75rem' }}>IP Origen</th>
                <th style={{ padding: '0.75rem' }}>Detalles Sanitizados</th>
                <th style={{ padding: '0.75rem' }}>Fecha y Hora</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Cargando bitácora de auditoría...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No hay registros con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr
                    key={log.id}
                    style={{
                      borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                    }}
                  >
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{
                        padding: '0.2rem 0.55rem',
                        borderRadius: '4px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        background:
                          log.status === 'SUCCESS' ? 'rgba(16, 185, 129, 0.15)' :
                          log.status === 'CRITICAL' ? 'rgba(239, 68, 68, 0.25)' :
                          log.status === 'WARNING' ? 'rgba(245, 158, 11, 0.2)' :
                          'rgba(59, 130, 246, 0.15)',
                        color:
                          log.status === 'SUCCESS' ? '#34d399' :
                          log.status === 'CRITICAL' ? '#f87171' :
                          log.status === 'WARNING' ? '#fbbf24' :
                          '#60a5fa',
                      }}>
                        {log.status}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem', fontWeight: 700, color: '#f3f4f6', fontFamily: 'var(--font-mono)' }}>
                      {log.action}
                    </td>
                    <td style={{ padding: '0.75rem', color: '#e5e7eb' }}>
                      {log.username || '<Anónimo>'}
                    </td>
                    <td style={{ padding: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      {log.ip_address}
                    </td>
                    <td style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                      {log.details ? JSON.stringify(log.details) : '-'}
                    </td>
                    <td style={{ padding: '0.75rem', color: 'var(--text-subtle)', fontSize: '0.78rem' }}>
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
};
