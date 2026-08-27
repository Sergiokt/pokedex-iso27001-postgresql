const API_BASE = '/api';

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  role: 'user' | 'admin' | 'auditor';
  createdAt: string;
  lastPasswordChange: string;
  failedAttempts?: number;
  isLocked?: boolean;
}

export interface CryptographyInfo {
  algorithm: string;
  costFactor: number;
  saltLength: string;
  hashPreview: string;
  isIso27001Compliant: boolean;
  standard: string;
}

export interface AuditLogItem {
  id: string;
  user_id: string | null;
  username: string | null;
  action: string;
  ip_address: string;
  user_agent: string;
  status: 'SUCCESS' | 'INFO' | 'WARNING' | 'CRITICAL';
  details: Record<string, any> | null;
  timestamp: string;
}

export interface PokemonItem {
  id: number;
  name: string;
  image: string;
  types: string[];
  height: number;
  weight: number;
  stats: {
    hp: number;
    attack: number;
    defense: number;
    specialAttack: number;
    specialDefense: number;
    speed: number;
  };
  abilities: string[];
  description?: string;
}

export interface PokemonTeam {
  id: string;
  team_name: string;
  pokemon_members: Array<{
    id: number;
    name: string;
    image: string;
    types: string[];
  }>;
  created_at: string;
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const config: RequestInit = {
    ...options,
    credentials: 'include', // Clave para cookies HttpOnly
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  };

  const response = await fetch(`${API_BASE}${endpoint}`, config);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMessage = data?.error || (data?.details ? JSON.stringify(data.details) : 'Error en la petición');
    throw new Error(errorMessage);
  }

  return data;
}

export const api = {
  // Autenticación
  register: (payload: { username: string; email: string; password: string }) =>
    request<{ success: boolean; user: UserProfile; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { usernameOrEmail: string; password: string }) =>
    request<{ success: boolean; user: UserProfile; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: () =>
    request<{ success: boolean; message: string }>('/auth/logout', {
      method: 'POST',
    }),

  getMe: () =>
    request<{
      success: boolean;
      data: {
        profile: UserProfile;
        cryptography: CryptographyInfo;
        recentActivity: AuditLogItem[];
      };
    }>('/auth/me'),

  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    request<{ success: boolean; message: string }>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Seguridad & Auditoría ISO 27001
  checkPasswordStrength: (password: string) =>
    request<{ success: boolean; data: { isStrong: boolean; score: number; issues: string[] } }>(
      '/security/check-password-strength',
      {
        method: 'POST',
        body: JSON.stringify({ password }),
      }
    ),

  getSecurityOverview: () =>
    request<{
      success: boolean;
      data: {
        metrics: {
          totalRegisteredUsers: number;
          currentlyLockedAccounts: number;
          totalAuditLogsRecorded: number;
          criticalAlertsDetected: number;
        };
        iso27001Controls: Array<{
          control: string;
          name: string;
          status: string;
          description: string;
        }>;
        recentAlerts: AuditLogItem[];
      };
    }>('/security/overview'),

  getAuditLogs: (params: { status?: string; action?: string; limit?: number; offset?: number }) => {
    const query = new URLSearchParams();
    if (params.status) query.append('status', params.status);
    if (params.action) query.append('action', params.action);
    if (params.limit) query.append('limit', params.limit.toString());
    if (params.offset) query.append('offset', params.offset.toString());
    return request<{
      success: boolean;
      data: { logs: AuditLogItem[]; total: number; limit: number; offset: number };
    }>(`/security/audit-logs?${query.toString()}`);
  },

  // Pokémon Catálogo
  getPokemonList: (params: { search?: string; type?: string; page?: number; limit?: number }) => {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.type) query.append('type', params.type);
    if (params.page) query.append('page', params.page.toString());
    if (params.limit) query.append('limit', params.limit.toString());
    return request<{
      success: boolean;
      data: { pokemon: PokemonItem[]; total: number; page: number; totalPages: number };
    }>(`/pokemon?${query.toString()}`);
  },

  getPokemonById: (id: number) =>
    request<{ success: boolean; data: PokemonItem }>(`/pokemon/${id}`),

  // Favoritos y Equipos
  getFavorites: () =>
    request<{ success: boolean; data: Array<{ id: string; pokemon_id: number; pokemon_name: string; pokemon_image: string; pokemon_types: string[] }> }>('/favorites'),

  addFavorite: (pokemon: { pokemonId: number; pokemonName: string; pokemonImage: string; pokemonTypes: string[] }) =>
    request<{ success: boolean; data: any }>('/favorites', {
      method: 'POST',
      body: JSON.stringify(pokemon),
    }),

  removeFavorite: (pokemonId: number) =>
    request<{ success: boolean; data: any }>(`/favorites/${pokemonId}`, {
      method: 'DELETE',
    }),

  getTeams: () =>
    request<{ success: boolean; data: PokemonTeam[] }>('/favorites/teams'),

  createTeam: (payload: { teamName: string; pokemonMembers: any[] }) =>
    request<{ success: boolean; data: PokemonTeam }>('/favorites/teams', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteTeam: (teamId: string) =>
    request<{ success: boolean; message: string }>(`/favorites/teams/${teamId}`, {
      method: 'DELETE',
    }),
};
