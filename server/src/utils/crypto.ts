import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 12; // Cumple con el estándar ISO/IEC 27001 para factor de coste en funciones de derivación de claves

/**
 * Hashing de contraseñas con Bcrypt / Salt de alta entropía (ISO 27001 A.8.24)
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(SALT_ROUNDS);
  return bcrypt.hash(password, salt);
}

/**
 * Verificación segura de contraseñas resistente a ataques de temporización (Timing Attacks)
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  try {
    return await bcrypt.compare(password, hash);
  } catch (error) {
    return false;
  }
}

/**
 * Verificador de fortaleza de contraseña según políticas ISO/IEC 27001 (Control A.8.5)
 */
export function checkPasswordStrength(password: string): {
  isStrong: boolean;
  score: number;
  issues: string[];
} {
  const issues: string[] = [];
  let score = 0;

  if (password.length >= 10) {
    score += 1;
  } else {
    issues.push('Debe contener al menos 10 caracteres.');
  }

  if (/[A-Z]/.test(password)) {
    score += 1;
  } else {
    issues.push('Debe incluir al menos una letra mayúscula (A-Z).');
  }

  if (/[a-z]/.test(password)) {
    score += 1;
  } else {
    issues.push('Debe incluir al menos una letra minúscula (a-z).');
  }

  if (/[0-9]/.test(password)) {
    score += 1;
  } else {
    issues.push('Debe incluir al menos un número (0-9).');
  }

  if (/[^A-Za-z0-9]/.test(password)) {
    score += 1;
  } else {
    issues.push('Debe incluir al menos un carácter especial (!@#$%^&*...).');
  }

  // Verificar contraseñas comunes o secuencias triviales
  const commonPatterns = ['12345', 'password', 'admin', 'qwerty', 'pokedex', 'pokemon'];
  const lower = password.toLowerCase();
  for (const pattern of commonPatterns) {
    if (lower.includes(pattern)) {
      issues.push(`No debe contener palabras o secuencias comunes como "${pattern}".`);
      score = Math.max(0, score - 1);
      break;
    }
  }

  return {
    isStrong: issues.length === 0,
    score,
    issues,
  };
}

/**
 * Inspección segura de metadatos criptográficos del hash para el visor de cuenta
 * (ISO 27001 A.8.12 - Prevención de Fuga de Datos: Solo expone metadatos y hash enmascarado)
 */
export function inspectHash(hash: string): {
  algorithm: string;
  costFactor: number;
  saltLength: number;
  hashPreview: string;
  isCompliant: boolean;
} {
  // Bcrypt format: $2a$12$...
  const parts = hash.split('$');
  const algorithm = parts[1] ? `Bcrypt (${parts[1]})` : 'Desconocido';
  const costFactor = parts[2] ? parseInt(parts[2], 10) : 0;
  
  // Enmascarar el hash para visualización de auditoría segura
  const prefix = hash.substring(0, 15);
  const hashPreview = `${prefix}...[PROTEGIDO_ISO27001]`;

  return {
    algorithm,
    costFactor,
    saltLength: 16, // Estándar 128-bit salt
    hashPreview,
    isCompliant: costFactor >= 12,
  };
}
