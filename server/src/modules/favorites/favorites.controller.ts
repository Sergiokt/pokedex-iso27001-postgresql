import { Response, NextFunction } from 'express';
import { FavoritesService } from './favorites.service';
import { favoriteSchema, teamSchema } from '../../utils/validators';
import { AuthenticatedRequest } from '../../middleware/authGuard';

export class FavoritesController {
  static async getFavorites(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return res.status(401).json({ success: false, error: 'No autenticado' });
      const favorites = await FavoritesService.getFavorites(req.user.id);
      return res.status(200).json({ success: true, data: favorites });
    } catch (error) {
      next(error);
    }
  }

  static async addFavorite(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return res.status(401).json({ success: false, error: 'No autenticado' });
      const validated = favoriteSchema.parse(req.body);
      const result = await FavoritesService.addFavorite(
        req.user.id,
        validated.pokemonId,
        validated.pokemonName,
        validated.pokemonImage,
        validated.pokemonTypes,
        req
      );
      return res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  static async removeFavorite(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return res.status(401).json({ success: false, error: 'No autenticado' });
      const pokemonId = parseInt(req.params.pokemonId, 10);
      if (isNaN(pokemonId)) {
        return res.status(400).json({ success: false, error: 'ID de Pokémon inválido' });
      }
      const result = await FavoritesService.removeFavorite(req.user.id, pokemonId, req);
      return res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  static async getTeams(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return res.status(401).json({ success: false, error: 'No autenticado' });
      const teams = await FavoritesService.getTeams(req.user.id);
      return res.status(200).json({ success: true, data: teams });
    } catch (error) {
      next(error);
    }
  }

  static async createTeam(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return res.status(401).json({ success: false, error: 'No autenticado' });
      const validated = teamSchema.parse(req.body);
      const team = await FavoritesService.createTeam(
        req.user.id,
        validated.teamName,
        validated.pokemonMembers,
        req
      );
      return res.status(201).json({ success: true, data: team });
    } catch (error) {
      next(error);
    }
  }

  static async deleteTeam(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return res.status(401).json({ success: false, error: 'No autenticado' });
      const teamId = req.params.teamId;
      const result = await FavoritesService.deleteTeam(req.user.id, teamId, req);
      return res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}
