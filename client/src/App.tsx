import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { PokedexCatalog } from './pages/PokedexCatalog';
import { ProfileSecurity } from './pages/ProfileSecurity';
import { TeamBuilder } from './pages/TeamBuilder';
import { AuditDashboard } from './pages/AuditDashboard';
import { AuthModal } from './pages/AuthModal';
import { ShieldCheck, Database, Lock, Heart } from 'lucide-react';

const AppContent: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'catalog' | 'security' | 'teams' | 'audit'>('catalog');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      <div style={{ flex: 1 }}>
        {activeTab === 'catalog' && <PokedexCatalog />}
        {activeTab === 'security' && (user ? <ProfileSecurity /> : <PokedexCatalog />)}
        {activeTab === 'teams' && (user ? <TeamBuilder /> : <PokedexCatalog />)}
        {activeTab === 'audit' && (user && (user.role === 'admin' || user.role === 'auditor') ? <AuditDashboard /> : <PokedexCatalog />)}
      </div>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      {/* Footer con Sellos de Seguridad ISO 27001 y PostgreSQL */}
      <footer style={{
        background: 'rgba(7, 10, 16, 0.95)',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        padding: '2.5rem 0',
        marginTop: 'auto',
      }}>
        <div className="container" style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.25rem',
          textAlign: 'center',
        }}>
          {/* Security Badges Row */}
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#22d3ee', fontSize: '0.8rem', fontWeight: 600 }}>
              <Lock size={15} />
              <span>Bcrypt Cost 12 (ISO 27001 A.8.24)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#34d399', fontSize: '0.8rem', fontWeight: 600 }}>
              <ShieldCheck size={15} />
              <span>Auditoría Inmutable (ISO 27001 A.8.15)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#60a5fa', fontSize: '0.8rem', fontWeight: 600 }}>
              <Database size={15} />
              <span>PostgreSQL Parameterized Pool</span>
            </div>
          </div>

          <p style={{ color: 'var(--text-subtle)', fontSize: '0.8rem', maxWidth: '600px' }}>
            Pokédex Cyber-Secure construida con arquitectura modular en Node.js, React y PostgreSQL bajo el marco de gestión de seguridad de la información ISO/IEC 27001:2022.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
