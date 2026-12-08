# Testing en Frontend (`frontend/`)

## Herramientas

- **Runner**: Vitest (`frontend/vitest.config.ts`, entorno `jsdom`, setup en `frontend/src/test/setup.ts`).
- **DOM / Eventos**: `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`.

## Qué se testea y cómo

1. **Funciones puras (`src/utils/*.test.ts`)**:
   - Probar entradas válidas, listas vacías y casos borde (ej. `academico.test.ts`).
2. **Servicios (`src/services/*.test.ts`)**:
   - Probar flujo feliz, errores esperados y recuperación ante estado corrupto en `localStorage` (ej. `authService.test.ts`).
   - Limpiar `localStorage` en `beforeEach` / `afterEach` para aislar cada test.
3. **Páginas y rutas (`src/pages/*.test.tsx`, `src/App.test.tsx`)**:
   - Buscar elementos por rol accesible, label o texto visible (`getByRole`, `getByLabelText`, `getByText`).
   - Simular interacción real con `userEvent`.
   - Envolver componentes con `MemoryRouter` cuando usen `react-router-dom`.

## Validación obligatoria

Después de agregar o modificar código/tests en `frontend/`, correr:

```powershell
npm run check
```
