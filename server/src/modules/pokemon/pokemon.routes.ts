import { Router } from 'express';
import { PokemonController } from './pokemon.controller';

const router = Router();

// Endpoints públicos del catálogo
router.get('/', PokemonController.list);
router.get('/:id', PokemonController.getById);

export default router;
