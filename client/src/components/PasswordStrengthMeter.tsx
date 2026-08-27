import React from 'react';
import { Check, X, ShieldCheck } from 'lucide-react';

interface PasswordStrengthMeterProps {
  password: string;
}

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({ password }) => {
  const rules = [
    { label: 'Mínimo 10 caracteres', valid: password.length >= 10 },
    { label: 'Al menos una mayúscula (A-Z)', valid: /[A-Z]/.test(password) },
    { label: 'Al menos una minúscula (a-z)', valid: /[a-z]/.test(password) },
    { label: 'Al menos un número (0-9)', valid: /[0-9]/.test(password) },
    { label: 'Carácter especial (!@#$%^&*...)', valid: /[^A-Za-z0-9]/.test(password) },
  ];

  const validCount = rules.filter((r) => r.valid).length;
  const percentage = (validCount / rules.length) * 100;

  const getColor = () => {
    if (validCount <= 2) return '#ef4444'; // Rojo
    if (validCount <= 3) return '#f59e0b'; // Naranja
    if (validCount <= 4) return '#eab308'; // Amarillo
    return '#10b981'; // Verde ISO 27001 compliant
  };

  const getLabel = () => {
    if (validCount === 0) return 'Sin evaluar';
    if (validCount <= 2) return 'Muy Débil (Rechazada por ISO 27001)';
    if (validCount <= 3) return 'Media (Requiere más complejidad)';
    if (validCount <= 4) return 'Buena';
    return 'Robusta (Conforme con ISO/IEC 27001 A.8.5)';
  };

  return (
    <div style={{
      marginTop: '0.75rem',
      padding: '0.85rem',
      borderRadius: 'var(--radius-sm)',
      background: 'rgba(0, 0, 0, 0.35)',
      border: '1px solid rgba(255, 255, 255, 0.08)',
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '0.4rem',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>
          <ShieldCheck size={14} color={getColor()} />
          Fortaleza Criptográfica (ISO 27001):
        </div>
        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: getColor() }}>
          {getLabel()}
        </span>
      </div>

      {/* Barra de Progreso */}
      <div style={{
        width: '100%',
        height: '5px',
        borderRadius: '3px',
        background: 'rgba(255, 255, 255, 0.1)',
        overflow: 'hidden',
        marginBottom: '0.6rem',
      }}>
        <div style={{
          width: `${percentage}%`,
          height: '100%',
          background: getColor(),
          transition: 'all 0.3s ease',
          boxShadow: `0 0 8px ${getColor()}`,
        }} />
      </div>

      {/* Lista de Criterios */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '0.35rem 0.6rem',
        fontSize: '0.72rem',
      }}>
        {rules.map((rule, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              color: rule.valid ? '#10b981' : '#6b7280',
              fontWeight: rule.valid ? 600 : 400,
            }}
          >
            {rule.valid ? <Check size={12} strokeWidth={3} /> : <X size={12} />}
            <span>{rule.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
