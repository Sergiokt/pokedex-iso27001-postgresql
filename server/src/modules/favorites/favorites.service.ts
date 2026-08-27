import { Request } from 'express';
import { query } from '../../db/connection';
import { logAuditEvent } from '../../middleware/auditLogger';

export class FavoritesService {
  /**
   * Agrega un Pokémon a los favoritos del usuario mediante consulta parametrizada
   */
  static async addFavorite(
    userId: string,
    pokemonId: number,
    pokemonName: string,
    pokemonImage: string,
    pokemonTypes: string[],
    req: Request
  ) {
    const result = await query(
      `INSERT INTO user_favorites (user_id, pokemon_id, pokemon_name, pokemon_image, pokemon_types)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (user_id, pokemon_id) DO NOTHING
       RETURNING *;`,
      [userId, pokemonId, pokemonName, pokemonImage, pokemonTypes]
    );

    await logAuditEvent({
      req,
      action: 'POKEMON_FAVORITE_ADD',
      status: 'SUCCESS',
      userId,
      details: { pokemonId, pokemonName },
    });

    return result.rows[0] || { message: 'El Pokémon ya estaba en tus favoritos.' };
  }

  /**
   * Obtiene todos los favoritos del usuario autenticado (Aislamiento por usuario)
   */
  static async getFavorites(userId: string) {
    const result = await query(
      `SELECT id, pokemon_id, pokemon_name, pokemon_image, pokemon_types, created_at
       FROM user_favorites
       WHERE user_id = $1
       ORDER BY created_at DESC;`,
      [userId]
    );

    return result.rows;
  }

  /**
   * Elimina un favorito
   */
  static async removeFavorite(userId: string, pokemonId: number, req: Request) {
    const result = await query(
      `DELETE FROM user_favorites
       WHERE user_id = $1 AND pokemon_id = $2
       RETURNING *;`,
      [userId, pokemonId]
    );

    if (result.rowCount && result.rowCount > 0) {
      await logAuditEvent({
        req,
        action: 'POKEMON_FAVORITE_REMOVE',
        status: 'INFO',
        userId,
        details: { pokemonId },
      });
    }

    return { success: true, removedCount: result.rowCount };
  }

  /**
   * Obtiene los equipos creados por el usuario
   */
  static async getTeams(userId: string) {
    const result = await query(
      `SELECT id, team_name, pokemon_members, created_at, updated_at
       FROM user_teams
       WHERE user_id = $1
       ORDER BY created_at DESC;`,
      [userId]
    );

    return result.rows;
  }

  /**
   * Crea un nuevo equipo Pokémon de hasta 6 miembros
   */
  static async createTeam(userId: string, teamName: string, pokemonMembers: any[], req: Request) {
    const result = await query(
      `INSERT INTO user_teams (user_id, team_name, pokemon_members)
       VALUES ($1, $2, $3)
       RETURNING *;`,
      [userId, teamName, JSON.stringify(pokemonMembers)]
    );

    const newTeam = result.rows[0];

    await logAuditEvent({
      req,
      action: 'POKEMON_TEAM_CREATE',
      status: 'SUCCESS',
      userId,
      details: { teamId: newTeam.id, teamName, memberCount: pokemonMembers.length },
    });

    return newTeam;
  }

  /**
   * Elimina un equipo asegurando propiedad (Prevención de IDOR - ISO 27001)
   */
  static async deleteTeam(userId: string, teamId: string, req: Request) {
    const result = await query(
      `DELETE FROM user_teams
       WHERE id = $1 AND user_id = $2
       RETURNING *;`,
      [teamId, userId]
    );

    if (!result.rowCount || result.rowCount === 0) {
      throw { status: 404, message: 'Equipo no encontrado o no autorizado para eliminarlo.' };
    }

    await logAuditEvent({
      req,
      action: 'POKEMON_TEAM_DELETE',
      status: 'INFO',
      userId,
      details: { teamId },
    });

    return { success: true, message: 'Equipo eliminado exitosamente.' };
  }
}
