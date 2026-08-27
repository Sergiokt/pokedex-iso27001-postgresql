import React from 'react';
import { PokemonItem } from '../services/api';
import { X, Heart, Shield, Zap, Sparkles, Scale, Ruler } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface PokemonModalProps {
  pokemon: PokemonItem | null;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (pokemon: PokemonItem) => void;
}

export const PokemonModal: React.FC<PokemonModalProps> = ({
  pokemon,
  onClose,
  isFavorite,
  onToggleFavorite,
}) => {
  const { user } = useAuth();
  if (!pokemon) return null;

  const totalStats =
    pokemon.stats.hp +
    pokemon.stats.attack +
    pokemon.stats.defense +
    pokemon.stats.specialAttack +
    pokemon.stats.specialDefense +
    pokemon.stats.speed;

  const statItems = [
    { label: 'HP (Puntos de Salud)', value: pokemon.stats.hp, max: 255, color: '#10b981' },
    { label: 'Ataque Físico', value: pokemon.stats.attack, max: 200, color: '#f87171' },
    { label: 'Defensa Física', value: pokemon.stats.defense, max: 230, color: '#60a5fa' },
    { label: 'Ataque Especial (Sp. Atk)', value: pokemon.stats.specialAttack, max: 194, color: '#f43f5e' },
    { label: 'Defensa Especial (Sp. Def)', value: pokemon.stats.specialDefense, max: 230, color: '#818cf8' },
    { label: 'Velocidad', value: pokemon.stats.speed, max: 200, color: '#fbbf24' },
  ];

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0, 0, 0, 0.8)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100,
      padding: '1.5rem',
    }} onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--bg-secondary)',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          borderRadius: 'var(--radius-lg)',
          width: '100%',
          maxWidth: '680px',
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: '0 25px 60px rgba(0,0,0,0.8), 0 0 30px rgba(59, 130, 246, 0.2)',
          position: 'relative',
        }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1.25rem',
            right: '1.25rem',
            background: 'rgba(255, 255, 255, 0.08)',
            color: '#fff',
            borderRadius: '50%',
            width: '36px',
            height: '36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10,
          }}
        >
          <X size={18} />
        </button>

        {/* Modal Header */}
        <div style={{
          padding: '2rem 2rem 1.5rem 2rem',
          background: 'linear-gradient(180deg, rgba(255,255,255,0.03) 0%, transparent 100%)',
          display: 'flex',
          gap: '2rem',
          alignItems: 'center',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}>
          <div style={{
            width: '150px',
            height: '150px',
            background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 'var(--radius-md)',
            flexShrink: 0,
          }}>
            <img
              src={pokemon.image}
              alt={pokemon.name}
              style={{
                width: '140px',
                height: '140px',
                objectFit: 'contain',
                filter: 'drop-shadow(0 10px 15px rgba(0,0,0,0.5))',
              }}
              className="float-effect"
            />
          </div>

          <div style={{ flex: 1 }}>
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.85rem',
              color: 'var(--text-subtle)',
              fontWeight: 700,
            }}>
              POKÉDEX REGISTRO #{String(pokemon.id).padStart(4, '0')}
            </div>
            <h2 style={{ fontSize: '2rem', color: '#fff', margin: '0.2rem 0 0.6rem 0' }}>
              {pokemon.name}
            </h2>

            {/* Types */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.8rem' }}>
              {pokemon.types.map((type) => (
                <span
                  key={type}
                  className={`type-${type}`}
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    padding: '0.25rem 0.75rem',
                    borderRadius: 'var(--radius-full)',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                  }}
                >
                  {type}
                </span>
              ))}
            </div>

            {/* Physical Stats */}
            <div style={{ display: 'flex', gap: '1.25rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <Ruler size={15} color="#38bdf8" />
                <span>Altura: <strong>{pokemon.height} m</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <Scale size={15} color="#fbbf24" />
                <span>Peso: <strong>{pokemon.weight} kg</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '1.5rem 2rem 2rem 2rem' }}>
          {/* Description */}
          {pokemon.description && (
            <p style={{
              fontSize: '0.9rem',
              color: 'var(--text-muted)',
              fontStyle: 'italic',
              background: 'rgba(0,0,0,0.3)',
              padding: '0.85rem 1.25rem',
              borderRadius: 'var(--radius-sm)',
              borderLeft: '3px solid var(--accent-blue)',
              marginBottom: '1.5rem',
            }}>
              "{pokemon.description}"
            </p>
          )}

          {/* Abilities */}
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
              Habilidades Especiales
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {pokemon.abilities.map((ability) => (
                <span
                  key={ability}
                  style={{
                    padding: '0.3rem 0.8rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(255, 255, 255, 0.06)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: '#e5e7eb',
                  }}
                >
                  ⚡ {ability}
                </span>
              ))}
            </div>
          </div>

          {/* Detailed Base Stats Bars */}
          <div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '0.85rem',
            }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff', textTransform: 'uppercase' }}>
                Estadísticas Base de Combate
              </span>
              <span style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.85rem',
                fontWeight: 700,
                color: '#38bdf8',
                background: 'rgba(56, 189, 248, 0.15)',
                padding: '0.2rem 0.6rem',
                borderRadius: '4px',
              }}>
                TOTAL: {totalStats}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {statItems.map((stat, idx) => {
                const pct = Math.min(100, (stat.value / stat.max) * 100);
                return (
                  <div key={idx}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.78rem',
                      marginBottom: '0.25rem',
                    }}>
                      <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>{stat.label}</span>
                      <span style={{ fontWeight: 700, color: '#fff', fontFamily: 'var(--font-mono)' }}>{stat.value}</span>
                    </div>
                    <div style={{
                      width: '100%',
                      height: '8px',
                      borderRadius: '4px',
                      background: 'rgba(255, 255, 255, 0.08)',
                      overflow: 'hidden',
                    }}>
                      <div style={{
                        width: `${pct}%`,
                        height: '100%',
                        background: stat.color,
                        boxShadow: `0 0 10px ${stat.color}`,
                        transition: 'width 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                      }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Footer */}
          {user && (
            <div style={{
              marginTop: '2rem',
              display: 'flex',
              gap: '1rem',
              borderTop: '1px solid rgba(255, 255, 255, 0.08)',
              paddingTop: '1.25rem',
            }}>
              <button
                onClick={() => onToggleFavorite(pokemon)}
                style={{
                  flex: 1,
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  background: isFavorite ? 'rgba(239, 68, 68, 0.15)' : 'linear-gradient(135deg, #ef4444, #dc2626)',
                  color: '#fff',
                  border: isFavorite ? '1px solid rgba(239, 68, 68, 0.4)' : 'none',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                }}
              >
                <Heart size={18} fill={isFavorite ? '#ef4444' : 'none'} />
                {isFavorite ? 'Quitar de Favoritos' : 'Guardar en Favoritos (PostgreSQL)'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
