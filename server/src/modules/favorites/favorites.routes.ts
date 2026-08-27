import { Router } from 'express';
import { FavoritesController } from './favorites.controller';
import { authGuard } from '../../middleware/authGuard';

const router = Router();

// Todas las rutas de favoritos y equipos requieren autenticación
router.use(authGuard);

router.get('/', FavoritesController.getFavorites);
router.post('/', FavoritesController.addFavorite);
router.delete('/:pokemonId', FavoritesController.removeFavorite);

router.get('/teams', FavoritesController.getTeams);
router.post('/teams', FavoritesController.createTeam);
router.delete('/teams/:teamId', FavoritesController.deleteTeam);

export default router;
