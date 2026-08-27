import { Request, Response, NextFunction } from 'express';
import { PokemonService } from './pokemon.service';

export class PokemonController {
  static async list(req: Request, res: Response, next: NextFunction) {
    try {
      const search = typeof req.query.search === 'string' ? req.query.search : '';
      const type = typeof req.query.type === 'string' ? req.query.type : 'all';
      const page = typeof req.query.page === 'string' ? parseInt(req.query.page, 10) : 1;
      const limit = typeof req.query.limit === 'string' ? parseInt(req.query.limit, 10) : 12;

      const result = await PokemonService.getPokemonList({
        search,
        type,
        page: isNaN(page) || page < 1 ? 1 : page,
        limit: isNaN(limit) || limit < 1 || limit > 50 ? 12 : limit,
      });

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ success: false, error: 'ID de Pokémon inválido' });
      }

      const pokemon = await PokemonService.getPokemonById(id);
      if (!pokemon) {
        return res.status(404).json({ success: false, error: 'Pokémon no encontrado' });
      }

      return res.status(200).json({
        success: true,
        data: pokemon,
      });
    } catch (error) {
      next(error);
    }
  }
}
