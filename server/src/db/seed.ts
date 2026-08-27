import { query } from './connection';
import { hashPassword } from '../utils/crypto';

export async function seedDatabase() {
  console.log('🌱 Iniciando siembra de datos de prueba para Pokédex Segura (ISO 27001)...');

  try {
    // 1. Usuarios con contraseñas que cumplen la política estricta de ISO 27001:
    // Mínimo 10 caracteres, mayúscula, minúscula, número y símbolo especial.
    const usersToSeed = [
      {
        username: 'admin',
        email: 'admin.security@pokedex.org',
        password: 'AdminSuperSecure#2026!',
        role: 'admin',
      },
      {
        username: 'auditor_iso',
        email: 'auditor.compliance@pokedex.org',
        password: 'AuditorISO27001#Pass!',
        role: 'auditor',
      },
      {
        username: 'ash_ketchum',
        email: 'ash.trainer@pallet.org',
        password: 'PikachuTrainer#999!',
        role: 'user',
      },
    ];

    for (const u of usersToSeed) {
      const existing = await query(`SELECT id FROM users WHERE username = $1;`, [u.username]);
      if (existing.rows.length === 0) {
        const hash = await hashPassword(u.password);
        const res = await query(
          `INSERT INTO users (username, email, password_hash, role)
           VALUES ($1, $2, $3, $4)
           RETURNING id;`,
          [u.username, u.email, hash, u.role]
        );
        console.log(`👤 Usuario creado: "${u.username}" (${u.role}) con hash Bcrypt factor 12.`);

        // Si es Ash, sembrar favoritos iniciales
        if (u.username === 'ash_ketchum') {
          const userId = res.rows[0].id;
          await query(
            `INSERT INTO user_favorites (user_id, pokemon_id, pokemon_name, pokemon_image, pokemon_types)
             VALUES
             ($1, 25, 'Pikachu', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png', ARRAY['electric']),
             ($1, 6, 'Charizard', 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png', ARRAY['fire', 'flying'])
             ON CONFLICT DO NOTHING;`,
            [userId]
          );

          await query(
            `INSERT INTO user_teams (user_id, team_name, pokemon_members)
             VALUES ($1, 'Equipo Campeón Kanto', $2);`,
            [
              userId,
              JSON.stringify([
                { id: 25, name: 'Pikachu', image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png', types: ['electric'] },
                { id: 6, name: 'Charizard', image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png', types: ['fire', 'flying'] },
                { id: 130, name: 'Gyarados', image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/130.png', types: ['water', 'flying'] },
                { id: 143, name: 'Snorlax', image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/143.png', types: ['normal'] },
                { id: 94, name: 'Gengar', image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/94.png', types: ['ghost', 'poison'] },
                { id: 448, name: 'Lucario', image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/448.png', types: ['fighting', 'steel'] },
              ]),
            ]
          );
        }
      } else {
        console.log(`ℹ️ Usuario "${u.username}" ya existe.`);
      }
    }

    console.log('✅ Siembra de datos completada con éxito.');
  } catch (err: any) {
    console.error('❌ Error durante el sembrado:', err.message);
  }
}

if (require.main === module) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}
