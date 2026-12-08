# Testing en Backend (`backend/`)

> Stack configurado: **Vitest + Supertest** (sin depender de una base MongoDB levantada).

## Qué está cubierto

1. **Middlewares y utilidades (`src/middlewares/`, `src/utils/`)**:
   - `validarId.test.ts`: rechaza ObjectIds inválidos con `400` y deja pasar IDs válidos (uno o múltiples parámetros).
   - `manejarError.test.ts`: formato consistente de respuestas de error (`400` ValidationError, `409` duplicado `11000`, `500` genérico).
2. **Modelos (`src/models/`)**:
   - `Materia.test.ts`, `Carrera.test.ts` y `Usuario.test.ts`: validaciones requeridas, `trim`/`lowercase`, `enum`, defaults y virtual `nombreCompleto` usando `validateSync()`.
3. **Rutas y controladores (`src/routes/`, `src/controllers/`)**:
   - `materias.test.ts` y `carreras.test.ts`: pruebas HTTP con `supertest` sobre `/api/materias` y `/api/carreras` (200/201/204/400/404/409) mockeando los modelos de Mongoose.
