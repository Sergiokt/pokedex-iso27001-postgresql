export interface PokemonListItem {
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

// Caché en memoria para alta velocidad y resiliencia offline
let pokemonCache: PokemonListItem[] = [];
let isCacheLoaded = false;

// Semillas iniciales ricas para disponibilidad inmediata y offline
const fallbackPokemon: PokemonListItem[] = [
  {
    id: 1,
    name: 'Bulbasaur',
    image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png',
    types: ['grass', 'poison'],
    height: 0.7,
    weight: 6.9,
    stats: { hp: 45, attack: 49, defense: 49, specialAttack: 65, specialDefense: 65, speed: 45 },
    abilities: ['Overgrow', 'Chlorophyll'],
    description: 'Una rara semilla fue plantada en su lomo al nacer. La planta brota y crece con este Pokémon.',
  },
  {
    id: 4,
    name: 'Charmander',
    image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/4.png',
    types: ['fire'],
    height: 0.6,
    weight: 8.5,
    stats: { hp: 39, attack: 52, defense: 43, specialAttack: 60, specialDefense: 50, speed: 65 },
    abilities: ['Blaze', 'Solar Power'],
    description: 'La llama en la punta de su cola arde según sus emociones. Si se apaga, el Pokémon muere.',
  },
  {
    id: 6,
    name: 'Charizard',
    image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png',
    types: ['fire', 'flying'],
    height: 1.7,
    weight: 90.5,
    stats: { hp: 78, attack: 84, defense: 78, specialAttack: 109, specialDefense: 85, speed: 100 },
    abilities: ['Blaze', 'Solar Power'],
    description: 'Escupe fuego tan caliente que funde las rocas. Causa incendios forestales sin querer.',
  },
  {
    id: 7,
    name: 'Squirtle',
    image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/7.png',
    types: ['water'],
    height: 0.5,
    weight: 9.0,
    stats: { hp: 44, attack: 48, defense: 65, specialAttack: 50, specialDefense: 64, speed: 43 },
    abilities: ['Torrent', 'Rain Dish'],
    description: 'Cuando retrae su largo cuello en el caparazón, dispara agua a una presión increíble.',
  },
  {
    id: 9,
    name: 'Blastoise',
    image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/9.png',
    types: ['water'],
    height: 1.6,
    weight: 85.5,
    stats: { hp: 79, attack: 83, defense: 100, specialAttack: 85, specialDefense: 105, speed: 78 },
    abilities: ['Torrent', 'Rain Dish'],
    description: 'Los cañones de agua en su caparazón disparan chorros capaces de perforar el acero.',
  },
  {
    id: 25,
    name: 'Pikachu',
    image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png',
    types: ['electric'],
    height: 0.4,
    weight: 6.0,
    stats: { hp: 35, attack: 55, defense: 40, specialAttack: 50, specialDefense: 50, speed: 90 },
    abilities: ['Static', 'Lightning Rod'],
    description: 'Almacena electricidad en sus mejillas rojas. Si se siente amenazado, descarga rayos.',
  },
  {
    id: 94,
    name: 'Gengar',
    image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/94.png',
    types: ['ghost', 'poison'],
    height: 1.5,
    weight: 40.5,
    stats: { hp: 60, attack: 65, defense: 60, specialAttack: 130, specialDefense: 75, speed: 110 },
    abilities: ['Cursed Body'],
    description: 'Se esconde en las sombras. Se dice que si sientes un escalofrío repentino, un Gengar está cerca.',
  },
  {
    id: 130,
    name: 'Gyarados',
    image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/130.png',
    types: ['water', 'flying'],
    height: 6.5,
    weight: 235.0,
    stats: { hp: 95, attack: 125, defense: 79, specialAttack: 60, specialDefense: 100, speed: 81 },
    abilities: ['Intimidate', 'Moxie'],
    description: 'Rara vez visto en estado salvaje. Enorme y feroz, es capaz de destruir ciudades enteras en su furia.',
  },
  {
    id: 143,
    name: 'Snorlax',
    image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/143.png',
    types: ['normal'],
    height: 2.1,
    weight: 460.0,
    stats: { hp: 160, attack: 110, defense: 65, specialAttack: 65, specialDefense: 110, speed: 30 },
    abilities: ['Immunity', 'Thick Fat', 'Gluttony'],
    description: 'Su estómago puede digerir cualquier tipo de comida, incluso si está podrida.',
  },
  {
    id: 149,
    name: 'Dragonite',
    image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/149.png',
    types: ['dragon', 'flying'],
    height: 2.2,
    weight: 210.0,
    stats: { hp: 91, attack: 134, defense: 95, specialAttack: 100, specialDefense: 100, speed: 80 },
    abilities: ['Inner Focus', 'Multiscale'],
    description: 'Un Pokémon noble y de buen corazón. Se dice que rescata a marineros que naufragan en el mar.',
  },
  {
    id: 150,
    name: 'Mewtwo',
    image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/150.png',
    types: ['psychic'],
    height: 2.0,
    weight: 122.0,
    stats: { hp: 106, attack: 110, defense: 90, specialAttack: 154, specialDefense: 90, speed: 130 },
    abilities: ['Pressure', 'Unnerve'],
    description: 'Creado por manipulación genética. Aunque los científicos le dieron el poder, olvidaron darle un corazón compasivo.',
  },
  {
    id: 151,
    name: 'Mew',
    image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/151.png',
    types: ['psychic'],
    height: 0.4,
    weight: 4.0,
    stats: { hp: 100, attack: 100, defense: 100, specialAttack: 100, specialDefense: 100, speed: 100 },
    abilities: ['Synchronize'],
    description: 'Tan raro que muchos expertos dicen que es un espejismo. Solo unos pocos lo han visto en el mundo.',
  },
  {
    id: 248,
    name: 'Tyranitar',
    image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/248.png',
    types: ['rock', 'dark'],
    height: 2.0,
    weight: 202.0,
    stats: { hp: 100, attack: 134, defense: 110, specialAttack: 95, specialDefense: 100, speed: 61 },
    abilities: ['Sand Stream', 'Unnerve'],
    description: 'Tan potente que puede derribar montañas enteras para hacer su nido. No teme a nada.',
  },
  {
    id: 282,
    name: 'Gardevoir',
    image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/282.png',
    types: ['psychic', 'fairy'],
    height: 1.6,
    weight: 48.4,
    stats: { hp: 68, attack: 65, defense: 65, specialAttack: 125, specialDefense: 115, speed: 80 },
    abilities: ['Synchronize', 'Trace', 'Telepathy'],
    description: 'Tiene la habilidad de predecir el futuro. Protegerá a su entrenador incluso a costa de su propia vida.',
  },
  {
    id: 448,
    name: 'Lucario',
    image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/448.png',
    types: ['fighting', 'steel'],
    height: 1.2,
    weight: 54.0,
    stats: { hp: 70, attack: 110, defense: 70, specialAttack: 115, specialDefense: 70, speed: 90 },
    abilities: ['Steadfast', 'Inner Focus', 'Justified'],
    description: 'Puede leer los pensamientos y movimientos de los demás al sentir sus auras.',
  },
  {
    id: 384,
    name: 'Rayquaza',
    image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/384.png',
    types: ['dragon', 'flying'],
    height: 7.0,
    weight: 206.5,
    stats: { hp: 105, attack: 150, defense: 90, specialAttack: 150, specialDefense: 90, speed: 95 },
    abilities: ['Air Lock'],
    description: 'Vive en la capa de ozono muy por encima de las nubes. Se dice que descendió para detener la lucha entre Groudon y Kyogre.',
  },
];

export class PokemonService {
  /**
   * Carga inicial y obtención del catálogo
   */
  static async getPokemonList({
    search = '',
    type = 'all',
    page = 1,
    limit = 12,
  }: {
    search?: string;
    type?: string;
    page?: number;
    limit?: number;
  }) {
    if (!isCacheLoaded || pokemonCache.length === 0) {
      pokemonCache = [...fallbackPokemon];
      isCacheLoaded = true;
      // Carga asíncrona de más pokémon si la red está disponible
      this.populatePokeApi().catch(() => {});
    }

    let filtered = [...pokemonCache];

    // Búsqueda por nombre o ID
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      filtered = filtered.filter(
        (p) => p.name.toLowerCase().includes(q) || p.id.toString() === q
      );
    }

    // Filtro por tipo
    if (type && type.toLowerCase() !== 'all') {
      const t = type.toLowerCase();
      filtered = filtered.filter((p) => p.types.includes(t));
    }

    const total = filtered.length;
    const startIndex = (page - 1) * limit;
    const paginated = filtered.slice(startIndex, startIndex + limit);

    return {
      pokemon: paginated,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  static async getPokemonById(id: number): Promise<PokemonListItem | null> {
    if (pokemonCache.length === 0) {
      pokemonCache = [...fallbackPokemon];
    }
    const found = pokemonCache.find((p) => p.id === id);
    if (found) return found;

    // Intentar buscar de PokeAPI
    try {
      const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
      if (res.ok) {
        const data: any = await res.json();
        const formatted: PokemonListItem = {
          id: data.id,
          name: data.name.charAt(0).toUpperCase() + data.name.slice(1),
          image: data.sprites?.other?.['official-artwork']?.front_default || data.sprites?.front_default,
          types: data.types.map((t: any) => t.type.name),
          height: data.height / 10,
          weight: data.weight / 10,
          stats: {
            hp: data.stats.find((s: any) => s.stat.name === 'hp')?.base_stat || 50,
            attack: data.stats.find((s: any) => s.stat.name === 'attack')?.base_stat || 50,
            defense: data.stats.find((s: any) => s.stat.name === 'defense')?.base_stat || 50,
            specialAttack: data.stats.find((s: any) => s.stat.name === 'special-attack')?.base_stat || 50,
            specialDefense: data.stats.find((s: any) => s.stat.name === 'special-defense')?.base_stat || 50,
            speed: data.stats.find((s: any) => s.stat.name === 'speed')?.base_stat || 50,
          },
          abilities: data.abilities.map((a: any) => a.ability.name.replace('-', ' ')),
        };
        pokemonCache.push(formatted);
        return formatted;
      }
    } catch {}

    return null;
  }

  /**
   * Carga dinámica de hasta 151 Pokémon desde PokeAPI en background
   */
  private static async populatePokeApi() {
    try {
      const listRes = await fetch('https://pokeapi.co/api/v2/pokemon?limit=151');
      if (!listRes.ok) return;
      const listData: any = await listRes.json();

      const promises = listData.results.map(async (item: { url: string }, index: number) => {
        const id = index + 1;
        // Evitar duplicar los ya cacheados
        if (pokemonCache.some((p) => p.id === id)) return null;

        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
        if (!res.ok) return null;
        const data: any = await res.json();

        return {
          id: data.id,
          name: data.name.charAt(0).toUpperCase() + data.name.slice(1),
          image: data.sprites?.other?.['official-artwork']?.front_default || data.sprites?.front_default,
          types: data.types.map((t: any) => t.type.name),
          height: data.height / 10,
          weight: data.weight / 10,
          stats: {
            hp: data.stats.find((s: any) => s.stat.name === 'hp')?.base_stat || 50,
            attack: data.stats.find((s: any) => s.stat.name === 'attack')?.base_stat || 50,
            defense: data.stats.find((s: any) => s.stat.name === 'defense')?.base_stat || 50,
            specialAttack: data.stats.find((s: any) => s.stat.name === 'special-attack')?.base_stat || 50,
            specialDefense: data.stats.find((s: any) => s.stat.name === 'special-defense')?.base_stat || 50,
            speed: data.stats.find((s: any) => s.stat.name === 'speed')?.base_stat || 50,
          },
          abilities: data.abilities.map((a: any) => a.ability.name.replace('-', ' ')),
        } as PokemonListItem;
      });

      const results = await Promise.all(promises);
      for (const item of results) {
        if (item && !pokemonCache.some((p) => p.id === item.id)) {
          pokemonCache.push(item);
        }
      }
      pokemonCache.sort((a, b) => a.id - b.id);
    } catch (e) {
      // Si falla, el fallback predeterminado mantiene el servicio operativo
    }
  }
}
