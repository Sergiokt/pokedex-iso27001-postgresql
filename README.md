# 🛡️ Pokédex Cyber-Secure | ISO/IEC 27001:2022 & PostgreSQL

Aplicación Web completa de Pokédex con gestión de cuentas de usuario, inspección criptográfica de contraseñas hasheadas y cumplimiento estricto del marco de seguridad de la norma **ISO/IEC 27001:2022 (Controles del Anexo A)** sobre base de datos **PostgreSQL**.

---

## 🌟 Características Principales

1. **Catálogo Pokédex & Explorador:**
   - Búsqueda en tiempo real por nombre o ID con caché de alta velocidad.
   - Filtro por 18 tipos elementales (Fuego, Agua, Planta, Dragón, Eléctrico, etc.).
   - Tarjetas interactivas y modal con estadísticas base (HP, Ataque, Defensa, Sp. Atk, Sp. Def, Velocidad) y radar de combate.
2. **Gestión de Favoritos y Equipos en PostgreSQL:**
   - Persistencia protegida por usuario mediante **consultas SQL 100% parametrizadas** (Prevención estricta de SQL Injection).
   - Creador de escuadras de hasta 6 Pokémon.
3. **Visor de Cuentas e Inspección de Contraseñas Hasheadas (ISO 27001 A.8.24):**
   - Muestra de forma segura la función criptográfica de derivación de claves (**Bcrypt con factor de coste 12 y salt de 128-bit**).
   - Hash enmascarado conforme al control A.8.12 (Prevención de Fuga de Datos).
   - Medidor interactivo de fortaleza de contraseñas con validación de 5 reglas ISO 27001.
4. **Centro de Auditoría & Monitoreo (ISO 27001 A.8.15 & A.5.15):**
   - Panel exclusivo para roles `admin` y `auditor` con registro inmutable de accesos, intentos fallidos, bloqueos y cambios de credenciales.
5. **Defensa contra Ataques de Fuerza Bruta (ISO 27001 A.8.5):**
   - Bloqueo automático de cuenta tras 5 intentos fallidos (15 minutos).
   - Rate limiting por IP en endpoints de autenticación.

---

## 🔒 Mapeo de Controles ISO/IEC 27001:2022

| Control | Nombre del Control | Implementación en el Proyecto |
| :--- | :--- | :--- |
| **A.8.24** | **Uso de Criptografía** | Hashing con factor de coste >= 12 (4096 iteraciones), tokens JWT firmados y cookies HttpOnly. |
| **A.8.15** | **Registro y Monitoreo** | Tabla inmutable `audit_logs` en PostgreSQL para rastreo forense de eventos de seguridad. |
| **A.8.5** | **Autenticación Segura** | Política de contraseñas complejas, bloqueo por fuerza bruta y limitación de tasa (Rate Limiting). |
| **A.8.28** | **Codificación Segura** | Consultas parametrizadas (Anti-SQLi), esquemas Zod y cabeceras HTTP de seguridad con Helmet. |
| **A.5.15** | **Control de Acceso (RBAC)** | Guards de autorización por roles (`user`, `admin`, `auditor`) y aislamiento de datos por usuario. |
| **A.8.12** | **Prevención de Fuga de Datos** | Sanitización de respuestas API y protección de credenciales sensibles. |

---

## 👥 Cuentas Demo Preconfiguradas

| Rol | Usuario | Contraseña (Cumple ISO 27001) | Permisos |
| :--- | :--- | :--- | :--- |
| 👑 **Admin** | `admin` | `AdminSuperSecure#2026!` | Acceso completo + Panel de Auditoría ISO 27001 |
| 🛡️ **Auditor** | `auditor_iso` | `AuditorISO27001#Pass!` | Consulta de métricas y bitácora de seguridad |
| ⚡ **Entrenador** | `ash_ketchum` | `PikachuTrainer#999!` | Favoritos, creador de equipos y visor de hash |

---

## 🚀 Guía de Inicio Rápido

### 1. Configurar la Base de Datos PostgreSQL
En el archivo `server/.env` ajusta el puerto y credenciales de tu PostgreSQL:
```env
DB_HOST=localhost
DB_PORT=5432       # Ajusta a tu puerto (ej. 5432, 5433 o 5434)
DB_USER=postgres   # Tu usuario de PostgreSQL
DB_PASSWORD=postgres # Tu contraseña de PostgreSQL
DB_NAME=pokedex_db
```

### 2. Iniciar el Backend
```bash
cd server
npm install
npm run dev
```

### 3. Iniciar el Frontend (React + Vite)
En otra terminal:
```bash
cd client
npm install
npm run dev
```
Abre en tu navegador: **http://localhost:5173**

### 4. Ejecutar la Suite de Pruebas de Seguridad
```bash
cd server
npm run test:security
```
