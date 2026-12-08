# Frontend — AGENTS.md

Reglas específicas para `frontend/` (complementan el `AGENTS.md` de la raíz).

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 (`@tailwindcss/vite`)
- React Router v7 (`react-router-dom`) y `lucide-react` para íconos
- Vitest + `@testing-library/react` + `jsdom` para tests

## Estructura de `frontend/src/`

- `components/`: componentes reutilizables
- `pages/`: una pantalla por archivo (ej. `LoginPage.tsx`, `DashboardPage.tsx`)
- `services/`: acceso a datos (hoy mock / `localStorage`; mañana `fetch` al backend real)
- `data/`: datos de ejemplo (`mockAlumno.ts`)
- `types/`: tipos e interfaces del dominio en TypeScript simple (`domain.ts`)
- `utils/`: funciones puras (ej. cálculos académicos)
- `test/`: configuración de Vitest (`setup.ts`)
- `index.css`: estilos globales y entrada de Tailwind

## Reglas de código

- Componentes de función con hooks simples (`useState`, paso de `props` desde `App.tsx`). No clases.
- Un componente por archivo, nombre en `PascalCase`.
- Componentes chicos y con una sola responsabilidad.
- Los componentes NO acceden a datos directamente: usan funciones de `src/services/`.
- Comentarios en español y solo donde expliquen el "por qué".

## Verificación

- Ejecutar `npm run check` dentro de `frontend/` (`tsc -b && vitest run && vite build`) después de cambios en código o tests.
