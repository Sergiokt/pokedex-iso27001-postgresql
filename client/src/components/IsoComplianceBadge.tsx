import React, { useState } from 'react';
import { ShieldCheck, Lock, FileText, Database, Code, EyeOff, X } from 'lucide-react';

export const IsoComplianceBadge: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  const controls = [
    {
      code: 'ISO 27001 A.8.24',
      title: 'Uso de Criptografía',
      desc: 'Hashing de contraseñas con factor de coste >= 12 (Bcrypt/Argon2id), salt de 128 bits y resistencia a ataques de temporización.',
      icon: <Lock size={18} color="#22d3ee" />,
      color: '#22d3ee',
    },
    {
      code: 'ISO 27001 A.8.15',
      title: 'Registro y Monitoreo (Audit Logs)',
      desc: 'Bitácora inmutable en PostgreSQL (`audit_logs`) que registra inicios de sesión, cambios de credenciales y accesos no autorizados sin almacenar PII.',
      icon: <FileText size={18} color="#10b981" />,
      color: '#10b981',
    },
    {
      code: 'ISO 27001 A.8.5',
      title: 'Autenticación Segura',
      desc: 'Defensa activa contra fuerza bruta: bloqueo temporal de cuenta tras 5 intentos fallidos (15 min) y Rate Limiting por IP.',
      icon: <ShieldCheck size={18} color="#f59e0b" />,
      color: '#f59e0b',
    },
    {
      code: 'ISO 27001 A.8.28',
      title: 'Codificación Segura',
      desc: 'Consultas 100% parametrizadas en PostgreSQL (Anti-SQL Injection), validación estricta de esquemas Zod y cabeceras Helmet.',
      icon: <Code size={18} color="#a855f7" />,
      color: '#a855f7',
    },
    {
      code: 'ISO 27001 A.5.15',
      title: 'Control de Acceso y RBAC',
      desc: 'Aislamiento de sesiones en cookies HttpOnly y control estricto de privilegios para roles `user`, `admin` y `auditor`.',
      icon: <Database size={18} color="#3b82f6" />,
      color: '#3b82f6',
    },
    {
      code: 'ISO 27001 A.8.12',
      title: 'Prevención de Fuga de Datos',
      desc: 'Sanitización automática de respuestas API: nunca se exponen hashes de contraseñas, secretos ni trazas de errores internos.',
      icon: <EyeOff size={18} color="#f43f5e" />,
      color: '#f43f5e',
    },
  ];

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.4rem 0.85rem',
          borderRadius: 'var(--radius-full)',
          background: 'rgba(6, 182, 212, 0.12)',
          border: '1px solid rgba(6, 182, 212, 0.35)',
          color: '#22d3ee',
          fontSize: '0.78rem',
          fontWeight: 700,
          cursor: 'pointer',
          boxShadow: '0 0 15px rgba(6, 182, 212, 0.2)',
        }}
      >
        <ShieldCheck size={16} />
        <span>Norma ISO/IEC 27001:2022 Activa</span>
      </button>

      {isOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 110,
            padding: '1.5rem',
          }}
          onClick={() => setIsOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid rgba(6, 182, 212, 0.3)',
              borderRadius: 'var(--radius-lg)',
              maxWidth: '640px',
              width: '100%',
              maxHeight: '85vh',
              overflowY: 'auto',
              padding: '2rem',
              boxShadow: '0 25px 60px rgba(0,0,0,0.8), 0 0 35px rgba(6, 182, 212, 0.2)',
              position: 'relative',
            }}
          >
            <button
              onClick={() => setIsOpen(false)}
              style={{
                position: 'absolute',
                top: '1.25rem',
                right: '1.25rem',
                background: 'rgba(255, 255, 255, 0.08)',
                color: '#fff',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={16} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'rgba(6, 182, 212, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <ShieldCheck size={24} color="#22d3ee" />
              </div>
              <div>
                <h3 style={{ fontSize: '1.3rem', color: '#fff' }}>
                  Marco de Seguridad ISO/IEC 27001:2022
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Controles de Seguridad de la Información implementados en esta Pokédex
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginTop: '1.5rem' }}>
              {controls.map((ctrl, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '0.9rem 1.1rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: `1px solid rgba(255, 255, 255, 0.07)`,
                    borderLeft: `4px solid ${ctrl.color}`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                    {ctrl.icon}
                    <span style={{ fontSize: '0.75rem', fontWeight: 800, color: ctrl.color, fontFamily: 'var(--font-mono)' }}>
                      {ctrl.code}
                    </span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff' }}>
                      — {ctrl.title}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                    {ctrl.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
