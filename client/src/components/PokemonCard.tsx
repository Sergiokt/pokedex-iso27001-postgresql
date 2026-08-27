import React, { useState } from 'react';
import { PokemonItem } from '../services/api';
import { Heart, Eye, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface PokemonCardProps {
  pokemon: PokemonItem;
  isFavorite: boolean;
  onToggleFavorite: (pokemon: PokemonItem) => void;
  onSelect: (pokemon: PokemonItem) => void;
}

export const PokemonCard: React.FC<PokemonCardProps> = ({
  pokemon,
  isFavorite,
  onToggleFavorite,
  onSelect,
}) => {
  const { user } = useAuth();
  const [isHovered, setIsHovered] = useState(false);

  const mainType = pokemon.types[0] || 'normal';

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        position: 'relative',
        borderRadius: 'var(--radius-md)',
        background: 'rgba(17, 24, 39, 0.7)',
        backdropFilter: 'blur(12px)',
        border: isHovered ? '1px solid rgba(59, 130, 246, 0.5)' : '1px solid rgba(255, 255, 255, 0.07)',
        boxShadow: isHovered ? '0 12px 30px rgba(0,0,0,0.6), 0 0 20px rgba(59, 130, 246, 0.2)' : '0 4px 20px rgba(0,0,0,0.3)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        transform: isHovered ? 'translateY(-6px)' : 'none',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top Banner with ID & Favorite */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.85rem 1rem 0.2rem 1rem',
      }}>
        <span style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '0.75rem',
          fontWeight: 700,
          color: 'var(--text-subtle)',
          letterSpacing: '0.05em',
        }}>
          #{String(pokemon.id).padStart(4, '0')}
        </span>

        {user && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(pokemon);
            }}
            title={isFavorite ? 'Eliminar de favoritos' : 'Guardar en PostgreSQL'}
            style={{
              background: isFavorite ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255, 255, 255, 0.06)',
              border: isFavorite ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: isFavorite ? '#ef4444' : 'var(--text-muted)',
              transition: 'all 0.2s',
            }}
          >
            <Heart size={16} fill={isFavorite ? '#ef4444' : 'none'} />
          </button>
        )}
      </div>

      {/* Pokemon Artwork */}
      <div
        onClick={() => onSelect(pokemon)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem',
          cursor: 'pointer',
          position: 'relative',
        }}
      >
        <div style={{
          position: 'absolute',
          width: '120px',
          height: '120px',
          borderRadius: '50%',
          background: `radial-gradient(circle, rgba(255,255,255,0.06) 0%, transparent 70%)`,
          filter: 'blur(10px)',
        }} />
        <img
          src={pokemon.image}
          alt={pokemon.name}
          loading="lazy"
          style={{
            width: '130px',
            height: '130px',
            objectFit: 'contain',
            filter: isHovered ? 'drop-shadow(0 8px 16px rgba(0,0,0,0.5)) scale(1.08)' : 'drop-shadow(0 4px 8px rgba(0,0,0,0.4))',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            zIndex: 1,
          }}
        />
      </div>

      {/* Info Section */}
      <div style={{ padding: '0 1rem 1rem 1rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <h3
          onClick={() => onSelect(pokemon)}
          style={{
            fontSize: '1.15rem',
            fontWeight: 700,
            marginBottom: '0.4rem',
            color: '#fff',
            cursor: 'pointer',
          }}
        >
          {pokemon.name}
        </h3>

        {/* Type Badges */}
        <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.85rem' }}>
          {pokemon.types.map((type) => (
            <span
              key={type}
              className={`type-${type}`}
              style={{
                fontSize: '0.7rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                padding: '0.2rem 0.55rem',
                borderRadius: 'var(--radius-full)',
                letterSpacing: '0.04em',
                boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
              }}
            >
              {type}
            </span>
          ))}
        </div>

        {/* Mini Stats Summary */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '0.4rem',
          background: 'rgba(0,0,0,0.25)',
          padding: '0.5rem',
          borderRadius: 'var(--radius-sm)',
          marginTop: 'auto',
          fontSize: '0.72rem',
        }}>
          <div>
            <div style={{ color: 'var(--text-subtle)', fontWeight: 600 }}>HP</div>
            <div style={{ fontWeight: 700, color: '#f3f4f6' }}>{pokemon.stats.hp}</div>
          </div>
          <div>
            <div style={{ color: 'var(--text-subtle)', fontWeight: 600 }}>ATK</div>
            <div style={{ fontWeight: 700, color: '#f87171' }}>{pokemon.stats.attack}</div>
          </div>
          <div>
            <div style={{ color: 'var(--text-subtle)', fontWeight: 600 }}>DEF</div>
            <div style={{ fontWeight: 700, color: '#60a5fa' }}>{pokemon.stats.defense}</div>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={() => onSelect(pokemon)}
          style={{
            marginTop: '0.75rem',
            padding: '0.5rem',
            borderRadius: 'var(--radius-sm)',
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: 'var(--text-main)',
            fontSize: '0.8rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.4rem',
          }}
        >
          <Eye size={14} />
          Inspeccionar Datos
        </button>
      </div>
    </div>
  );
};
