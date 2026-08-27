import { z } from 'zod';
import { checkPasswordStrength } from './crypto';

// Esquema de Registro Seguro
export const registerSchema = z.object({
  username: z
    .string({ required_error: 'El nombre de usuario es obligatorio' })
    .trim()
    .min(3, 'El nombre de usuario debe tener al menos 3 caracteres')
    .max(30, 'El nombre de usuario no puede exceder 30 caracteres')
    .regex(/^[a-zA-Z0-9_-]+$/, 'El usuario solo puede contener letras, números, guiones y guiones bajos'),
  email: z
    .string({ required_error: 'El correo electrónico es obligatorio' })
    .trim()
    .email('El correo electrónico no tiene un formato válido')
    .max(255, 'El correo electrónico es demasiado largo'),
  password: z
    .string({ required_error: 'La contraseña es obligatoria' })
    .refine((pwd) => {
      const evaluation = checkPasswordStrength(pwd);
      return evaluation.isStrong;
    }, {
      message: 'La contraseña no cumple con los requisitos de seguridad ISO 27001 (mínimo 10 caracteres, mayúscula, minúscula, número y símbolo)',
    }),
});

// Esquema de Inicio de Sesión
export const loginSchema = z.object({
  usernameOrEmail: z
    .string({ required_error: 'Debe ingresar su usuario o correo' })
    .trim()
    .min(1, 'El usuario o correo es obligatorio'),
  password: z
    .string({ required_error: 'La contraseña es obligatoria' })
    .min(1, 'La contraseña es obligatoria'),
});

// Esquema de Cambio de Contraseña
export const changePasswordSchema = z.object({
  currentPassword: z.string({ required_error: 'La contraseña actual es requerida' }),
  newPassword: z
    .string({ required_error: 'La nueva contraseña es requerida' })
    .refine((pwd) => {
      const evaluation = checkPasswordStrength(pwd);
      return evaluation.isStrong;
    }, {
      message: 'La nueva contraseña no cumple con los requisitos de seguridad ISO 27001 (mínimo 10 caracteres, mayúscula, minúscula, número y símbolo)',
    }),
});

// Esquema para Guardar Favorito Pokémon
export const favoriteSchema = z.object({
  pokemonId: z.number().int().positive('ID de Pokémon inválido'),
  pokemonName: z.string().trim().min(1).max(100),
  pokemonImage: z.string().trim().url('URL de imagen inválida'),
  pokemonTypes: z.array(z.string().trim()).min(1).max(3),
});

// Esquema para Crear/Actualizar Equipo Pokémon
export const teamSchema = z.object({
  teamName: z.string().trim().min(1, 'El nombre del equipo es obligatorio').max(50),
  pokemonMembers: z.array(
    z.object({
      id: z.number().int().positive(),
      name: z.string(),
      image: z.string(),
      types: z.array(z.string()),
      stats: z.record(z.number()).optional(),
    })
  ).min(1, 'El equipo debe tener al menos 1 Pokémon').max(6, 'Un equipo Pokémon no puede tener más de 6 miembros'),
});
