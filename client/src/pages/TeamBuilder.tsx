import React, { useState, useEffect } from 'react';
import { api, PokemonTeam, PokemonItem } from '../services/api';
import { Users, Plus, Trash2, Shield, Sparkles, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const TeamBuilder: React.FC = () => {
  const { user } = useAuth();
  const [teams, setTeams] = useState<PokemonTeam[]>([]);
  const [allPokemon, setAllPokemon] = useState<PokemonItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Formulario nuevo equipo
  const [isCreating, setIsCreating] = useState(false);
  const [teamName, setTeamName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<PokemonItem[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchTeamsAndPokemon = async () => {
    setIsLoading(true);
    try {
      const [teamsRes, pokeRes] = await Promise.all([
        api.getTeams(),
        api.getPokemonList({ limit: 50 }),
      ]);

      if (teamsRes.success) setTeams(teamsRes.data);
      if (pokeRes.success) setAllPokemon(pokeRes.data.pokemon);
    } catch (err) {
      console.error('Error al cargar equipos:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamsAndPokemon();
  }, [user]);

  const handleAddMember = (pokemon: PokemonItem) => {
    if (selectedMembers.length >= 6) {
      setErrorMsg('Un equipo Pokémon no puede tener más de 6 miembros (Regla Oficial).');
      return;
    }
    setErrorMsg(null);
    setSelectedMembers((prev) => [...prev, pokemon]);
  };

  const handleRemoveMember = (index: number) => {
    setSelectedMembers((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName.trim()) {
      setErrorMsg('El nombre del equipo es obligatorio.');
      return;
    }
    if (selectedMembers.length === 0) {
      setErrorMsg('Debes seleccionar al menos 1 Pokémon.');
      return;
    }

    try {
      const res = await api.createTeam({
        teamName,
        pokemonMembers: selectedMembers.map((p) => ({
          id: p.id,
          name: p.name,
          image: p.image,
          types: p.types,
        })),
      });

      if (res.success) {
        setTeams((prev) => [res.data, ...prev]);
        setIsCreating(false);
        setTeamName('');
        setSelectedMembers([]);
        setErrorMsg(null);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al guardar equipo en PostgreSQL');
    }
  };

  const handleDeleteTeam = async (teamId: string) => {
    try {
      await api.deleteTeam(teamId);
      setTeams((prev) => prev.filter((t) => t.id !== teamId));
    } catch (err) {
      console.error('Error al eliminar equipo:', err);
    }
  };

  return (
    <main className="container" style={{ padding: '2rem 1.5rem 5rem 1.5rem' }}>
      {/* Banner */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '2rem',
        padding: '1.5rem 2rem',
        borderRadius: 'var(--radius-lg)',
        background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%)',
        border: '1px solid rgba(139, 92, 246, 0.3)',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.3rem' }}>
            <Users size={26} color="#a78bfa" />
            <h1 style={{ fontSize: '2rem', color: '#fff' }}>
              Gestor de Equipos Pokémon
            </h1>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Crea y organiza tus escuadras de combate de hasta 6 Pokémon protegidas con aislamiento por usuario en <strong>PostgreSQL</strong>.
          </p>
        </div>

        <button
          onClick={() => setIsCreating(!isCreating)}
          style={{
            padding: '0.65rem 1.25rem',
            borderRadius: 'var(--radius-sm)',
            background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)',
            color: '#fff',
            fontSize: '0.9rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            boxShadow: '0 4px 14px rgba(139, 92, 246, 0.4)',
          }}
        >
          <Plus size={18} />
          {isCreating ? 'Cancelar Creación' : 'Crear Nuevo Equipo'}
        </button>
      </div>

      {/* Panel de Creación */}
      {isCreating && (
        <div className="glass-panel" style={{ padding: '1.75rem', marginBottom: '2.5rem', border: '1px solid rgba(139, 92, 246, 0.4)' }}>
          <h2 style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '1rem' }}>
            Armar Nueva Escuadra (Hasta 6 Pokémon)
          </h2>

          {errorMsg && (
            <div style={{
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(239, 68, 68, 0.2)',
              color: '#f87171',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              fontSize: '0.85rem',
              marginBottom: '1rem',
            }}>
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSaveTeam}>
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                Nombre de la Escuadra:
              </label>
              <input
                type="text"
                required
                placeholder="Ej. Escuadra de Élite Kanto, Campeones Dragón..."
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  background: 'rgba(0, 0, 0, 0.35)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: 'var(--radius-sm)',
                  color: '#fff',
                  fontSize: '0.9rem',
                }}
              />
            </div>

            {/* Ranuras del equipo (6 slots) */}
            <div style={{ marginBottom: '1.5rem' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#a78bfa', textTransform: 'uppercase' }}>
                Ranuras del Equipo ({selectedMembers.length}/6):
              </span>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
                gap: '0.85rem',
                marginTop: '0.6rem',
              }}>
                {[0, 1, 2, 3, 4, 5].map((slotIdx) => {
                  const member = selectedMembers[slotIdx];
                  return (
                    <div
                      key={slotIdx}
                      style={{
                        height: '130px',
                        borderRadius: 'var(--radius-md)',
                        background: member ? 'rgba(139, 92, 246, 0.15)' : 'rgba(0,0,0,0.3)',
                        border: member ? '1px solid rgba(139, 92, 246, 0.4)' : '1px dashed rgba(255,255,255,0.15)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative',
                        padding: '0.5rem',
                      }}
                    >
                      {member ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleRemoveMember(slotIdx)}
                            style={{
                              position: 'absolute',
                              top: '4px',
                              right: '4px',
                              background: 'rgba(239, 68, 68, 0.2)',
                              color: '#f87171',
                              borderRadius: '50%',
                              width: '22px',
                              height: '22px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            ×
                          </button>
                          <img
                            src={member.image}
                            alt={member.name}
                            style={{ width: '60px', height: '60px', objectFit: 'contain' }}
                          />
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fff', marginTop: '0.2rem', textAlign: 'center' }}>
                            {member.name}
                          </span>
                        </>
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', fontWeight: 600 }}>
                          Ranura #{slotIdx + 1}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Selector de Pokémon Disponibles */}
            <div style={{ marginBottom: '1.5rem' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                Haz clic para agregar Pokémon al equipo:
              </span>
              <div style={{
                display: 'flex',
                gap: '0.6rem',
                overflowX: 'auto',
                padding: '0.85rem 0',
              }}>
                {allPokemon.map((poke) => (
                  <button
                    key={poke.id}
                    type="button"
                    onClick={() => handleAddMember(poke)}
                    style={{
                      flexShrink: 0,
                      padding: '0.5rem',
                      borderRadius: 'var(--radius-sm)',
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      width: '85px',
                    }}
                  >
                    <img src={poke.image} alt={poke.name} style={{ width: '45px', height: '45px', objectFit: 'contain' }} />
                    <span style={{ fontSize: '0.7rem', color: '#fff', fontWeight: 600, marginTop: '0.2rem' }}>
                      {poke.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              style={{
                padding: '0.75rem 1.5rem',
                borderRadius: 'var(--radius-sm)',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.9rem',
                boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)',
              }}
            >
              Guardar Equipo en PostgreSQL
            </button>
          </form>
        </div>
      )}

      {/* Lista de Equipos Existentes */}
      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <RefreshCw size={30} className="pulsing-led" color="#a78bfa" />
        </div>
      ) : teams.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '4rem 2rem',
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-glass)',
        }}>
          <Users size={40} color="var(--text-subtle)" style={{ marginBottom: '0.75rem' }} />
          <h3 style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '0.4rem' }}>Aún no has creado equipos</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Haz clic en "Crear Nuevo Equipo" para guardar tu primera escuadra en PostgreSQL.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {teams.map((team) => (
            <div
              key={team.id}
              className="glass-panel"
              style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.15rem', color: '#fff', fontWeight: 700 }}>
                  {team.team_name}
                </h3>
                <button
                  onClick={() => handleDeleteTeam(team.id)}
                  title="Eliminar Equipo"
                  style={{
                    background: 'rgba(239, 68, 68, 0.15)',
                    color: '#f87171',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.35rem 0.6rem',
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>

              {/* Miembros del equipo */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '0.75rem',
                background: 'rgba(0,0,0,0.3)',
                padding: '0.85rem',
                borderRadius: 'var(--radius-sm)',
                marginTop: 'auto',
              }}>
                {team.pokemon_members.map((member, i) => (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                    <img src={member.image} alt={member.name} style={{ width: '50px', height: '50px', objectFit: 'contain' }} />
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#f3f4f6', marginTop: '0.2rem' }}>
                      {member.name}
                    </span>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: '0.85rem', fontSize: '0.72rem', color: 'var(--text-subtle)' }}>
                Guardado el: {new Date(team.created_at).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};
