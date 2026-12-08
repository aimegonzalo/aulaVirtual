# Backend — AGENTS.md

Reglas específicas para `backend/` (complementan el `AGENTS.md` de la raíz).

## Stack

- Node.js + TypeScript (`import` / `export`, compilado a CommonJS)
- Express 5
- Mongoose 9 (MongoDB)
- `dotenv` para variables de entorno

## Estructura de `backend/`

- `server.ts`: punto de entrada, middlewares globales, montaje de rutas `/api/*` y conexión a DB.
- `src/config/`: configuración de conexión (`db.ts`).
- `src/models/`: esquemas y modelos de Mongoose (`Usuario.ts`, `Carrera.ts`, `Materia.ts`).
- `src/controllers/`: lógica de cada recurso (`carreras.ts`, `materias.ts`).
- `src/routes/`: definición de endpoints Express (`carreras.ts`, `materias.ts`).
- `src/middlewares/`: validaciones y middlewares reutilizables (`validarId.ts`).
- `src/utils/`: utilidades compartidas (`manejarError.ts`).

## Reglas de código

- Mantener la separación `routes -> middlewares -> controllers -> models`.
- Reutilizar `validarId` y `manejarError` en lugar de duplicar validaciones o manejo de errores.
- No exponer credenciales ni leer secretos fuera de `process.env` (`.env` nunca se commitea).
- Mantener consistencia con los tipos/contratos que espera `frontend/src/types/domain.ts`.
