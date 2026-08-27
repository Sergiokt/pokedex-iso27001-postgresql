import React, { useState, useEffect } from 'react';
import { api, PokemonItem } from '../services/api';
import { PokemonCard } from '../components/PokemonCard';
import { PokemonModal } from '../components/PokemonModal';
import { IsoComplianceBadge } from '../components/IsoComplianceBadge';
import { useAuth } from '../context/AuthContext';
import { Search, Filter, RefreshCw, ChevronLeft, ChevronRight, Heart } from 'lucide-react';

const POKEMON_TYPES = [
  'all', 'fire', 'water', 'grass', 'electric', 'psychic', 'ice',
  'dragon', 'dark', 'fairy', 'normal', 'fighting', 'flying',
  'poison', 'ground', 'rock', 'bug', 'ghost', 'steel'
];

export const PokedexCatalog: React.FC = () => {
  const { user } = useAuth();
  const [pokemonList, setPokemonList] = useState<PokemonItem[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [selectedPokemon, setSelectedPokemon] = useState<PokemonItem | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [onlyFavorites, setOnlyFavorites] = useState<boolean>(false);

  // Cargar catálogo de Pokémon
  const fetchPokemon = async () => {
    setIsLoading(true);
    try {
      const res = await api.getPokemonList({
        search: searchTerm,
        type: selectedType,
        page,
        limit: 12,
      });

      if (res.success && res.data) {
        setPokemonList(res.data.pokemon);
        setTotalPages(res.data.totalPages);
        setTotalCount(res.data.total);
      }
    } catch (err) {
      console.error('Error al cargar Pokémon:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Cargar favoritos del usuario desde PostgreSQL
  const fetchFavorites = async () => {
    if (!user) {
      setFavorites([]);
      return;
    }
    try {
      const res = await api.getFavorites();
      if (res.success && res.data) {
        setFavorites(res.data.map((f) => f.pokemon_id));
      }
    } catch (err) {
      console.error('Error al cargar favoritos:', err);
    }
  };

  useEffect(() => {
    fetchPokemon();
  }, [searchTerm, selectedType, page]);

  useEffect(() => {
    fetchFavorites();
  }, [user]);

  const handleToggleFavorite = async (pokemon: PokemonItem) => {
    if (!user) return;
    const isFav = favorites.includes(pokemon.id);
    try {
      if (isFav) {
        await api.removeFavorite(pokemon.id);
        setFavorites((prev) => prev.filter((id) => id !== pokemon.id));
      } else {
        await api.addFavorite({
          pokemonId: pokemon.id,
          pokemonName: pokemon.name,
          pokemonImage: pokemon.image,
          pokemonTypes: pokemon.types,
        });
        setFavorites((prev) => [...prev, pokemon.id]);
      }
    } catch (err) {
      console.error('Error al actualizar favorito:', err);
    }
  };

  const displayedList = onlyFavorites
    ? pokemonList.filter((p) => favorites.includes(p.id))
    : pokemonList;

  return (
    <main className="container" style={{ padding: '2rem 1.5rem 4rem 1.5rem' }}>
      {/* Top Hero Banner */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '1.5rem',
        marginBottom: '2rem',
        padding: '1.5rem 2rem',
        borderRadius: 'var(--radius-lg)',
        background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.08) 0%, rgba(59, 130, 246, 0.08) 100%)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '0.4rem' }}>
            <h1 style={{ fontSize: '2.2rem', color: '#fff' }}>
              Explorador Pokédex
            </h1>
            <IsoComplianceBadge />
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Sistema de registro y combate Pokémon respaldado en <strong>PostgreSQL</strong> con controles de seguridad <strong>ISO/IEC 27001</strong>.
          </p>
        </div>

        {user && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            background: 'rgba(0,0,0,0.3)',
            padding: '0.6rem 1.2rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid rgba(255,255,255,0.06)',
          }}>
            <button
              onClick={() => setOnlyFavorites(!onlyFavorites)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.45rem 0.9rem',
                borderRadius: 'var(--radius-sm)',
                background: onlyFavorites ? 'rgba(239, 68, 68, 0.25)' : 'rgba(255, 255, 255, 0.06)',
                color: onlyFavorites ? '#f87171' : 'var(--text-muted)',
                border: onlyFavorites ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid rgba(255, 255, 255, 0.1)',
                fontSize: '0.85rem',
                fontWeight: 600,
              }}
            >
              <Heart size={16} fill={onlyFavorites ? '#ef4444' : 'none'} />
              <span>Solo Favoritos ({favorites.length})</span>
            </button>
          </div>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem',
        marginBottom: '2rem',
        background: 'var(--bg-card)',
        padding: '1.25rem',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-glass)',
      }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {/* Search Input */}
          <div style={{
            flex: 1,
            minWidth: '260px',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
          }}>
            <Search size={18} color="var(--text-subtle)" style={{ position: 'absolute', left: '1rem' }} />
            <input
              type="text"
              placeholder="Buscar Pokémon por nombre o número (#0025)..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              style={{
                width: '100%',
                padding: '0.75rem 1rem 0.75rem 2.8rem',
                background: 'rgba(0, 0, 0, 0.35)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: 'var(--radius-sm)',
                color: '#fff',
                fontSize: '0.9rem',
              }}
            />
          </div>
        </div>

        {/* Type Badges Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase', marginRight: '0.3rem' }}>
            Tipo:
          </span>
          {POKEMON_TYPES.map((type) => {
            const isSelected = selectedType === type;
            return (
              <button
                key={type}
                onClick={() => {
                  setSelectedType(type);
                  setPage(1);
                }}
                className={type !== 'all' ? `type-${type}` : ''}
                style={{
                  padding: '0.3rem 0.75rem',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  opacity: isSelected ? 1 : 0.45,
                  transform: isSelected ? 'scale(1.06)' : 'none',
                  boxShadow: isSelected ? '0 0 12px rgba(255,255,255,0.3)' : 'none',
                  background: type === 'all' ? (isSelected ? '#3b82f6' : 'rgba(255,255,255,0.1)') : undefined,
                  color: type === 'all' ? '#fff' : undefined,
                  border: isSelected ? '2px solid #fff' : '1px solid transparent',
                  transition: 'all 0.2s',
                }}
              >
                {type}
              </button>
            );
          })}
        </div>
      </div>

      {/* Pokemon Grid */}
      {isLoading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
          <RefreshCw size={36} color="var(--accent-blue)" className="pulsing-led" style={{ animation: 'spin 1.5s linear infinite' }} />
          <p style={{ marginTop: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Cargando catálogo seguro...</p>
        </div>
      ) : displayedList.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '4rem 2rem',
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-glass)',
        }}>
          <h3 style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '0.5rem' }}>No se encontraron Pokémon</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Prueba ajustando los filtros de búsqueda o tipo elemental.
          </p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
          gap: '1.5rem',
        }}>
          {displayedList.map((pokemon) => (
            <PokemonCard
              key={pokemon.id}
              pokemon={pokemon}
              isFavorite={favorites.includes(pokemon.id)}
              onToggleFavorite={handleToggleFavorite}
              onSelect={setSelectedPokemon}
            />
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {!onlyFavorites && totalPages > 1 && (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '1rem',
          marginTop: '3rem',
        }}>
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            style={{
              padding: '0.6rem 1rem',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: page === 1 ? 'var(--text-subtle)' : '#fff',
              cursor: page === 1 ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.85rem',
              fontWeight: 600,
            }}
          >
            <ChevronLeft size={16} />
            Anterior
          </button>

          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            Página <strong>{page}</strong> de <strong>{totalPages}</strong> ({totalCount} Pokémon)
          </span>

          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            style={{
              padding: '0.6rem 1rem',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: page === totalPages ? 'var(--text-subtle)' : '#fff',
              cursor: page === totalPages ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.85rem',
              fontWeight: 600,
            }}
          >
            Siguiente
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* Detailed Modal */}
      <PokemonModal
        pokemon={selectedPokemon}
        onClose={() => setSelectedPokemon(null)}
        isFavorite={selectedPokemon ? favorites.includes(selectedPokemon.id) : false}
        onToggleFavorite={handleToggleFavorite}
      />
    </main>
  );
};
