import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, ShieldAlert, User, LogOut, LogIn, Users, Database } from 'lucide-react';

interface NavbarProps {
  activeTab: 'catalog' | 'security' | 'teams' | 'audit';
  setActiveTab: (tab: 'catalog' | 'security' | 'teams' | 'audit') => void;
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, onOpenAuth }) => {
  const { user, logout } = useAuth();

  return (
    <header style={{
      background: 'rgba(11, 15, 25, 0.85)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      position: 'sticky',
      top: 0,
      zIndex: 50,
    }}>
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '4.5rem',
      }}>
        {/* Brand & Pokédex Sensor Lights */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          {/* Pokédex LED Indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{
              width: '18px',
              height: '18px',
              borderRadius: '50%',
              background: '#06b6d4',
              boxShadow: '0 0 14px #06b6d4, inset 0 0 4px #fff',
              border: '2px solid rgba(255,255,255,0.6)',
            }} className="pulsing-led" title="ISO 27001 Sistema Criptográfico Activo" />
            <div style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: '#ef4444',
              boxShadow: '0 0 8px #ef4444',
            }} />
            <div style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: '#eab308',
              boxShadow: '0 0 8px #eab308',
            }} />
            <div style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: '#10b981',
              boxShadow: '0 0 8px #10b981',
            }} />
          </div>

          <div
            onClick={() => setActiveTab('catalog')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              cursor: 'pointer',
            }}
          >
            <div style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              background: 'linear-gradient(180deg, #ef4444 50%, #ffffff 50%)',
              border: '3px solid #111827',
              boxShadow: '0 0 10px rgba(239, 68, 68, 0.5)',
              position: 'relative',
            }}>
              <div style={{
                position: 'absolute',
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: '#ffffff',
                border: '2px solid #111827',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
              }} />
            </div>
            <div>
              <span style={{
                fontSize: '1.25rem',
                fontWeight: 800,
                letterSpacing: '-0.03em',
                background: 'linear-gradient(90deg, #ffffff, #93c5fd)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>
                POKÉDEX
              </span>
              <span style={{
                marginLeft: '0.4rem',
                fontSize: '0.7rem',
                padding: '0.15rem 0.45rem',
                borderRadius: '4px',
                background: 'rgba(6, 182, 212, 0.15)',
                color: '#22d3ee',
                border: '1px solid rgba(6, 182, 212, 0.3)',
                fontWeight: 700,
                letterSpacing: '0.05em',
              }}>
                ISO 27001
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            onClick={() => setActiveTab('catalog')}
            style={{
              padding: '0.55rem 1rem',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.9rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              color: activeTab === 'catalog' ? '#fff' : 'var(--text-muted)',
              background: activeTab === 'catalog' ? 'rgba(59, 130, 246, 0.18)' : 'transparent',
              border: activeTab === 'catalog' ? '1px solid rgba(59, 130, 246, 0.4)' : '1px solid transparent',
            }}
          >
            <Database size={16} />
            Catálogo
          </button>

          {user && (
            <>
              <button
                onClick={() => setActiveTab('security')}
                style={{
                  padding: '0.55rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  color: activeTab === 'security' ? '#22d3ee' : 'var(--text-muted)',
                  background: activeTab === 'security' ? 'rgba(6, 182, 212, 0.18)' : 'transparent',
                  border: activeTab === 'security' ? '1px solid rgba(6, 182, 212, 0.4)' : '1px solid transparent',
                }}
              >
                <Shield size={16} />
                Mi Cuenta & Hash
              </button>

              <button
                onClick={() => setActiveTab('teams')}
                style={{
                  padding: '0.55rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  color: activeTab === 'teams' ? '#a78bfa' : 'var(--text-muted)',
                  background: activeTab === 'teams' ? 'rgba(139, 92, 246, 0.18)' : 'transparent',
                  border: activeTab === 'teams' ? '1px solid rgba(139, 92, 246, 0.4)' : '1px solid transparent',
                }}
              >
                <Users size={16} />
                Mis Equipos
              </button>
            </>
          )}

          {/* Tab de Auditoría para rol Admin o Auditor */}
          {user && (user.role === 'admin' || user.role === 'auditor') && (
            <button
              onClick={() => setActiveTab('audit')}
              style={{
                padding: '0.55rem 1rem',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.9rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: activeTab === 'audit' ? '#f43f5e' : 'var(--text-muted)',
                background: activeTab === 'audit' ? 'rgba(244, 63, 94, 0.18)' : 'transparent',
                border: activeTab === 'audit' ? '1px solid rgba(244, 63, 94, 0.4)' : '1px solid transparent',
              }}
            >
              <ShieldAlert size={16} />
              Auditoría ISO 27001
            </button>
          )}
        </nav>

        {/* User Status / Auth Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
              <div
                onClick={() => setActiveTab('security')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  padding: '0.4rem 0.8rem',
                  borderRadius: 'var(--radius-full)',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  cursor: 'pointer',
                }}
              >
                <div style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '50%',
                  background: user.role === 'admin' ? '#ef4444' : user.role === 'auditor' ? '#f59e0b' : '#3b82f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: '#fff',
                }}>
                  {user.username.charAt(0).toUpperCase()}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{user.username}</span>
                  <span style={{
                    fontSize: '0.65rem',
                    color: user.role === 'admin' ? '#f87171' : user.role === 'auditor' ? '#fbbf24' : '#60a5fa',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                  }}>
                    {user.role}
                  </span>
                </div>
              </div>

              <button
                onClick={logout}
                title="Cerrar Sesión Segura"
                style={{
                  padding: '0.5rem',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(239, 68, 68, 0.12)',
                  color: '#f87171',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              style={{
                padding: '0.6rem 1.25rem',
                borderRadius: 'var(--radius-sm)',
                background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '0.9rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                boxShadow: '0 4px 14px rgba(239, 68, 68, 0.4)',
              }}
            >
              <LogIn size={16} />
              Acceso Seguro
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
