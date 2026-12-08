---
name: testing
description: >-
  Use this skill when writing, updating, debugging, or running automated tests
  in the aulaVirtual project (frontend Vitest + Testing Library or backend tests).
---

# Testing en aulaVirtual

Guía viva de pruebas del proyecto. Mantiene convenciones simples y claras para cada capa (`frontend/` y `backend/`).

## Flujo rápido

1. Identificar la capa afectada (`frontend/` o `backend/`).
2. Leer la referencia correspondiente antes de escribir tests nuevos:
   - Frontend: [references/frontend.md](./references/frontend.md)
   - Backend: [references/backend.md](./references/backend.md)
3. Escribir tests claros, enfocados en comportamiento visible y casos borde reales.
4. Ejecutar la suite completa de la capa modificada y verificar que todo pase sin errores.

## Comandos

- **Frontend** (ejecutar dentro de `frontend/`):
  - Solo tests: `npm test` (`vitest run`)
  - Modo watch: `npm run test:watch`
  - Verificación completa (tipos + tests + build): `npm run check`
- **Backend** (ejecutar dentro de `backend/`):
  - Solo tests: `npm test` (`vitest run`)
  - Modo watch: `npm run test:watch`
  - Verificación completa (tipos + tests + build): `npm run check`

## Criterios generales

- Un archivo de test al lado del módulo que prueba (`*.test.ts` / `*.test.tsx`).
- No testear detalles internos de implementación ni librerías externas; probar entradas, salidas y comportamiento del usuario.
- Mantener los datos de prueba mínimos y legibles.
