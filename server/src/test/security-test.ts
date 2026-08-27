import { checkPasswordStrength, verifyPassword, hashPassword } from '../utils/crypto';
import { registerSchema, loginSchema } from '../utils/validators';

async function runSecurityTestSuite() {
  console.log('======================================================');
  console.log('🛡️  EJECUTANDO SUITE DE PRUEBAS DE SEGURIDAD ISO 27001');
  console.log('======================================================\n');

  let passedTests = 0;
  let totalTests = 0;

  function assert(condition: boolean, testName: string) {
    totalTests++;
    if (condition) {
      console.log(`✅ [PASS] ${testName}`);
      passedTests++;
    } else {
      console.error(`❌ [FAIL] ${testName}`);
    }
  }

  // 1. Prueba de Criptografía (ISO 27001 A.8.24)
  console.log('--- 1. Criptografía y Hashing Seguro ---');
  const samplePassword = 'TrainerPikachu#2026!';
  const hash = await hashPassword(samplePassword);
  assert(hash.startsWith('$2a$12$') || hash.startsWith('$2b$12$'), 'Hash generado con algoritmo Bcrypt con factor de coste >= 12');
  assert(hash !== samplePassword, 'La contraseña NUNCA se almacena en texto plano');
  
  const isValid = await verifyPassword(samplePassword, hash);
  assert(isValid === true, 'Verificación exitosa con la contraseña correcta');

  const isInvalid = await verifyPassword('WrongPassword123!', hash);
  assert(isInvalid === false, 'Rechazo seguro con contraseña incorrecta');

  // 2. Prueba de Políticas de Contraseña (ISO 27001 A.8.5)
  console.log('\n--- 2. Políticas de Contraseñas Robustas ---');
  const weakPassword1 = '12345';
  const eval1 = checkPasswordStrength(weakPassword1);
  assert(!eval1.isStrong, 'Rechazo de contraseñas cortas y triviales');

  const weakPassword2 = 'password12345';
  const eval2 = checkPasswordStrength(weakPassword2);
  assert(!eval2.isStrong, 'Rechazo de contraseñas sin mayúsculas ni símbolos');

  const strongPassword = 'MasterBall#2026Secure!';
  const eval3 = checkPasswordStrength(strongPassword);
  assert(eval3.isStrong && eval3.score >= 5, 'Aprobación de contraseñas conformes con ISO 27001');

  // 3. Prueba de Prevención de Inyección SQL (ISO 27001 A.8.28)
  console.log('\n--- 3. Validación de Esquemas y Prevención SQLi / XSS ---');
  const maliciousInput1 = "admin' OR '1'='1";
  const parseResult1 = registerSchema.safeParse({
    username: maliciousInput1,
    email: 'hacker@malicious.com',
    password: 'Secure#Password123!',
  });
  assert(!parseResult1.success, 'Rechazo de nombres de usuario con caracteres SQL maliciosos');

  const xssInput = "<script>alert('xss')</script>";
  const parseResult2 = registerSchema.safeParse({
    username: xssInput,
    email: 'hacker@malicious.com',
    password: 'Secure#Password123!',
  });
  assert(!parseResult2.success, 'Rechazo de payloads XSS en el nombre de usuario');

  console.log('\n======================================================');
  console.log(`📊 RESULTADO: ${passedTests}/${totalTests} pruebas superadas exitosamente.`);
  console.log('======================================================\n');
}

runSecurityTestSuite();
