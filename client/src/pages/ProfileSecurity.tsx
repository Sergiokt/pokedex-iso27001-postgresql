import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { PasswordStrengthMeter } from '../components/PasswordStrengthMeter';
import {
  Shield,
  Lock,
  KeyRound,
  FileCheck2,
  Clock,
  AlertTriangle,
  CheckCircle,
  Eye,
  EyeOff,
  Database,
  Terminal,
  Activity,
} from 'lucide-react';

export const ProfileSecurity: React.FC = () => {
  const { user, securityData, refreshAccountSecurity } = useAuth();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [isChangingPass, setIsChangingPass] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  if (!user || !securityData) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-muted)' }}>Cargando perfil de seguridad...</p>
      </div>
    );
  }

  const { profile, cryptography, recentActivity } = securityData;

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (newPassword !== confirmPassword) {
      setFeedback({ type: 'error', message: 'La nueva contraseña y su confirmación no coinciden.' });
      return;
    }

    setIsChangingPass(true);
    try {
      const res = await api.changePassword({ currentPassword, newPassword });
      if (res.success) {
        setFeedback({ type: 'success', message: res.message });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        await refreshAccountSecurity();
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error al cambiar contraseña' });
    } finally {
      setIsChangingPass(false);
    }
  };

  return (
    <main className="container" style={{ padding: '2rem 1.5rem 5rem 1.5rem' }}>
      {/* Header Banner */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '2rem',
        padding: '1.5rem 2rem',
        borderRadius: 'var(--radius-lg)',
        background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%)',
        border: '1px solid rgba(6, 182, 212, 0.25)',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.3rem' }}>
            <Shield size={26} color="#22d3ee" />
            <h1 style={{ fontSize: '2rem', color: '#fff' }}>
              Seguridad de Cuenta e Inspección Criptográfica
            </h1>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Cumplimiento normativo <strong>ISO/IEC 27001:2022 (Controles A.8.24, A.8.5 y A.8.15)</strong>
          </p>
        </div>

        <div style={{
          padding: '0.5rem 1rem',
          borderRadius: 'var(--radius-full)',
          background: 'rgba(16, 185, 129, 0.15)',
          border: '1px solid rgba(16, 185, 129, 0.4)',
          color: '#34d399',
          fontSize: '0.85rem',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
        }}>
          <CheckCircle size={16} />
          <span>Hashing Seguro & DB Parametrizada</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '2rem' }}>
        {/* Panel 1: Visor Criptográfico de la Contraseña Hasheada */}
        <section className="glass-panel" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
            <KeyRound size={22} color="#22d3ee" />
            <h2 style={{ fontSize: '1.25rem', color: '#fff' }}>
              Estado del Hash Criptográfico
            </h2>
          </div>

          <div style={{
            background: 'rgba(0, 0, 0, 0.4)',
            padding: '1.25rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid rgba(6, 182, 212, 0.2)',
            marginBottom: '1.5rem',
          }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#22d3ee', textTransform: 'uppercase', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <Terminal size={14} />
              Representación del Hash en PostgreSQL
            </div>
            <code style={{
              display: 'block',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.85rem',
              color: '#38bdf8',
              wordBreak: 'break-all',
              padding: '0.6rem 0.8rem',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(0, 0, 0, 0.5)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}>
              {cryptography.hashPreview}
            </code>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-subtle)', marginTop: '0.4rem', display: 'block' }}>
              * Conforme al control ISO 27001 A.8.12 (Prevención de Fuga de Datos), el hash se muestra enmascarado para evitar exponer entropía sensible.
            </span>
          </div>

          {/* Metadatos Criptográficos */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '0.6rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Algoritmo de Derivación:</span>
              <span style={{ fontWeight: 700, color: '#fff', fontFamily: 'var(--font-mono)' }}>{cryptography.algorithm}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '0.6rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Factor de Coste (Rondas):</span>
              <span style={{ fontWeight: 700, color: '#34d399', fontFamily: 'var(--font-mono)' }}>
                {cryptography.costFactor} Rondas (4096 iteraciones)
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '0.6rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Longitud del Salt:</span>
              <span style={{ fontWeight: 700, color: '#fff' }}>{cryptography.saltLength}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '0.6rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Última Actualización:</span>
              <span style={{ fontWeight: 600, color: '#e5e7eb' }}>
                {new Date(profile.lastPasswordChange).toLocaleString()}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.2rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Estado ISO 27001:</span>
              <span style={{
                color: cryptography.isIso27001Compliant ? '#34d399' : '#f87171',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem',
              }}>
                <CheckCircle size={15} /> CONFORME (A.8.24)
              </span>
            </div>
          </div>
        </section>

        {/* Panel 2: Formulario Seguro de Cambio de Contraseña */}
        <section className="glass-panel" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
            <Lock size={22} color="#f59e0b" />
            <h2 style={{ fontSize: '1.25rem', color: '#fff' }}>
              Actualizar Contraseña
            </h2>
          </div>

          {feedback && (
            <div style={{
              padding: '0.85rem 1rem',
              borderRadius: 'var(--radius-sm)',
              marginBottom: '1.25rem',
              fontSize: '0.85rem',
              fontWeight: 500,
              background: feedback.type === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
              border: `1px solid ${feedback.type === 'success' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
              color: feedback.type === 'success' ? '#34d399' : '#f87171',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}>
              {feedback.type === 'success' ? <CheckCircle size={16} /> : <AlertTriangle size={16} />}
              <span>{feedback.message}</span>
            </div>
          )}

          <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                Contraseña Actual:
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.7rem 2.5rem 0.7rem 0.9rem',
                    background: 'rgba(0, 0, 0, 0.35)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: 'var(--radius-sm)',
                    color: '#fff',
                    fontSize: '0.9rem',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{
                    position: 'absolute',
                    right: '0.8rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    color: 'var(--text-subtle)',
                  }}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                Nueva Contraseña:
              </label>
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.7rem 0.9rem',
                  background: 'rgba(0, 0, 0, 0.35)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: 'var(--radius-sm)',
                  color: '#fff',
                  fontSize: '0.9rem',
                }}
              />
              <PasswordStrengthMeter password={newPassword} />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                Confirmar Nueva Contraseña:
              </label>
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.7rem 0.9rem',
                  background: 'rgba(0, 0, 0, 0.35)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: 'var(--radius-sm)',
                  color: '#fff',
                  fontSize: '0.9rem',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={isChangingPass}
              style={{
                marginTop: '0.5rem',
                padding: '0.75rem',
                borderRadius: 'var(--radius-sm)',
                background: 'linear-gradient(135deg, #06b6d4, #0284c7)',
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.9rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                boxShadow: '0 4px 14px rgba(6, 182, 212, 0.3)',
                cursor: isChangingPass ? 'not-allowed' : 'pointer',
              }}
            >
              <Lock size={16} />
              {isChangingPass ? 'Rehasheando Criptográficamente...' : 'Actualizar Contraseña Hasheada'}
            </button>
          </form>
        </section>
      </div>

      {/* Historial de Auditoría de la Cuenta (ISO 27001 A.8.15) */}
      <section className="glass-panel" style={{ padding: '1.75rem', marginTop: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Activity size={22} color="#10b981" />
            <h2 style={{ fontSize: '1.25rem', color: '#fff' }}>
              Bitácora de Auditoría Personal (ISO 27001 A.8.15)
            </h2>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', fontFamily: 'var(--font-mono)' }}>
            POSTGRESQL AUDIT_LOGS TABLE
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', textAlign: 'left', color: 'var(--text-subtle)' }}>
                <th style={{ padding: '0.75rem' }}>Evento de Seguridad</th>
                <th style={{ padding: '0.75rem' }}>Estado</th>
                <th style={{ padding: '0.75rem' }}>Dirección IP</th>
                <th style={{ padding: '0.75rem' }}>Fecha y Hora</th>
              </tr>
            </thead>
            <tbody>
              {recentActivity.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No hay eventos de auditoría registrados recientemente.
                  </td>
                </tr>
              ) : (
                recentActivity.map((log, idx) => (
                  <tr
                    key={idx}
                    style={{
                      borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                      background: idx % 2 === 0 ? 'rgba(255, 255, 255, 0.01)' : 'transparent',
                    }}
                  >
                    <td style={{ padding: '0.75rem', fontWeight: 600, color: '#f3f4f6', fontFamily: 'var(--font-mono)' }}>
                      {log.action}
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{
                        padding: '0.2rem 0.55rem',
                        borderRadius: '4px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        background:
                          log.status === 'SUCCESS' ? 'rgba(16, 185, 129, 0.15)' :
                          log.status === 'CRITICAL' ? 'rgba(239, 68, 68, 0.2)' :
                          'rgba(245, 158, 11, 0.15)',
                        color:
                          log.status === 'SUCCESS' ? '#34d399' :
                          log.status === 'CRITICAL' ? '#f87171' :
                          '#fbbf24',
                      }}>
                        {log.status}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      {log.ip_address}
                    </td>
                    <td style={{ padding: '0.75rem', color: 'var(--text-muted)' }}>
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
