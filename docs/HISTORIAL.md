# Historial y Contexto del Proyecto: Aula Virtual

Este archivo funciona como registro vivo del proyecto para mantener contexto de las decisiones tomadas, la arquitectura actual y lo que falta implementar. Se irá actualizando en cada avance.

---

## 1. Contexto y Decisiones de Arquitectura

- **Modelo base**: Diagrama UML en [aulaVirtual.uxf](../aulaVirtual.uxf) (`Alumno`, `Carrera`, `Materia`, `Comision`, `Inscripcion`, `Turno`, `EstadoInscripcion`).
- **Estructura del repositorio**:
  - `frontend/`: Aplicación web en **React 19 + Vite + TypeScript + Tailwind CSS v4**.
  - `backend/`: API en **Node.js + Express 5 + TypeScript + Mongoose 9 (MongoDB)** con autenticación **JWT** y **bcryptjs**.
  - `docs/`: Documentación e historial del proyecto.
  - `AGENTS.md` (raíz, `frontend/` y `backend/`) y `.agents/skills/`: Reglas y skills del proyecto para Antigravity.
- **Convenciones de código (Frontend)**:
  - React simple con `useState` y paso de `props` desde `App.tsx` (sin `Context` ni hooks complejos).
  - Rutas con `react-router-dom` (`/login`, `/register`, `/completar-perfil`, `/dashboard`, `/inscripciones`, `/historial`, `/plan-estudios` y `/me`).
  - TypeScript básico (`type` e `interface` simples) comentado en español.
  - Capa `src/services/` desacoplada para comunicarse con la API del backend mediante `fetch` y token JWT.

---

## 2. Registro de Avances

### Sesión 1 — Base Frontend: Login y Dashboard Básico de Alumno

1. **Paso 1 — Base del proyecto y modelo de dominio**
   - Inicialización de Vite + React 19 + TypeScript + Tailwind CSS v4 dentro de `frontend/`.
   - Creación de tipos del dominio en `frontend/src/types/domain.ts` a partir de `aulaVirtual.uxf`.
   - Creación de datos de prueba en `frontend/src/data/mockAlumno.ts` (`MOCK_ALUMNO` y `DEMO_CREDENTIALS`).

2. **Paso 2 — Servicio de autenticación y página de Login (`/login`)**
   - Creación de `frontend/src/services/authService.ts` (`login`, `logout`, `getCurrentSession`) con persistencia temporal en `localStorage`.
   - Creación de `frontend/src/pages/LoginPage.tsx` con validación de formulario, visibilidad de contraseña, manejo de errores y botón para completar credenciales demo.

3. **Paso 3 — Layout y Dashboard Básico (`/dashboard`)**
   - Creación de `frontend/src/components/Layout.tsx` con sidebar responsiva, barra superior, toggle de modo claro/oscuro y cierre de sesión.
   - Creación de `frontend/src/pages/DashboardPage.tsx` con 3 bloques:
     - Tarjeta de perfil del alumno (nombre completo, estado activo, DNI, email, carrera).
     - KPIs rápidos (materias en curso, materias aprobadas, promedio estimado, carga horaria actual).
     - Tabla de materias en curso (materia, comisión, período, turno, carga horaria, estado).
   - Conexión de rutas, sesión y tema claro/oscuro en `frontend/src/App.tsx`.

### Sesión 2 — Configuración de Tests Unitarios (Estado Actual)

1. **Entorno de testing en `frontend/`**
   - Instalación de `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom` y `@testing-library/user-event`.
   - Configuración en `frontend/vitest.config.ts` y `frontend/src/test/setup.ts`.
   - Agregado de scripts `test`, `test:watch` y `check` (`tsc -b && vitest run && vite build`) en `frontend/package.json`.
2. **Tests unitarios implementados (21 tests en 4 archivos)**
   - Extracción de cálculos académicos puros a `frontend/src/utils/academico.ts` (usados por `DashboardPage.tsx`) y cobertura en `frontend/src/utils/academico.test.ts`.
   - Tests de `frontend/src/services/authService.test.ts` (`login`, `logout`, `getCurrentSession` y recuperación ante JSON corrupto).
   - Tests de `frontend/src/pages/LoginPage.test.tsx` (validación, botón demo, visibilidad de contraseña, login exitoso y error).
   - Tests de `frontend/src/App.test.tsx` (redirecciones según sesión y cierre de sesión).

### Sesión 3 — Estructura inicial de Backend y Configuración de Agentes/Skills (Estado Actual)

1. **Base de `backend/`**
   - Inicialización de servidor Express 5 + Mongoose 9 + `dotenv` en `backend/server.js`.
   - Creación de conexión a MongoDB (`backend/src/config/db.js`), modelos (`Usuario.js`, `Carrera.js`, `Materia.js`), controladores y rutas (`/api/materias`, `/api/carreras`), middleware `validarId.js` y utilidad `manejarError.js`.
2. **Reglas y Skills del proyecto**
   - Organización de reglas jerárquicas en `AGENTS.md` (raíz), `frontend/AGENTS.md` y `backend/AGENTS.md`.
   - Creación del skill vivo de testing en `.agents/skills/testing/SKILL.md` con referencias separadas para `frontend/` y `backend/`.

### Sesión 4 — Tests Unitarios de Backend

1. **Entorno de testing en `backend/`**
   - Instalación de `vitest`, `supertest` y `@types/supertest`.
   - Agregado de scripts `test`, `test:watch` y `check` (`tsc --noEmit && vitest run && tsc`) en `backend/package.json` y exclusión de `**/*.test.ts` en `backend/tsconfig.json`.
2. **Tests unitarios implementados (24 tests en 7 archivos)**
   - Middlewares y utilidades: `validarId.test.ts` (3 tests) y `manejarError.test.ts` (3 tests).
   - Modelos Mongoose (`validateSync()`): `Materia.test.ts` (2 tests), `Carrera.test.ts` (2 tests) y `Usuario.test.ts` (2 tests).
   - Rutas y controladores (`supertest` + mocks): `materias.test.ts` (6 tests) y `carreras.test.ts` (6 tests).

### Sesión 5 — Migración a TypeScript, Autenticación JWT e Integración Front-Back

1. **Migración de `backend/` a TypeScript y Seguridad**
   - Conversión de `server.js` y `backend/src/**/*.js` a TypeScript (`server.ts`, `tsconfig.json`, `tsx`, scripts `dev`, `build`, `start`, `typecheck`).
   - Instalación de `bcryptjs`, `jsonwebtoken`, `cors` y sus tipos (`@types/bcryptjs`, `@types/jsonwebtoken`, `@types/cors`).
   - Creación del middleware `backend/src/middlewares/autenticar.ts` para validar tokens JWT.
2. **Nuevos Endpoints en `backend/`**
   - `auth`: `backend/src/controllers/auth.ts` y `backend/src/routes/auth.ts` (`/api/auth`).
   - `dashboard`: `backend/src/routes/dashboard.ts` (`/api/dashboard`).
   - `usuarios`: `backend/src/controllers/usuarios.ts` y `backend/src/routes/usuarios.ts` (`/api/usuarios`).
   - Montaje de CORS y rutas en `backend/server.ts` (`/api/auth`, `/api/dashboard`, `/api/materias`, `/api/carreras`, `/api/usuarios`).
3. **Integración en `frontend/` (Registro, Perfil y Sesión JWT)**
   - Actualización de `frontend/src/types/domain.ts` y `frontend/src/services/authService.ts` para autenticar contra el backend real y gestionar el token JWT (incluyendo expiración automática de sesión en `frontend/src/App.tsx`).
   - Creación de `frontend/src/pages/RegisterPage.tsx` (`/register`) y `frontend/src/pages/CompletarPerfilPage.tsx` (`/completar-perfil`).
   - Actualización de `frontend/src/pages/LoginPage.tsx` y `frontend/src/pages/DashboardPage.tsx` para el flujo integrado con backend.

### Sesión 6 — Secciones del Alumno: Perfil (`/me`), Inscripciones, Historial Académico, Plan de Estudios y Cupos

1. **Nuevos modelos, utilidades y endpoints en `backend/`**
   - Creación de modelos `backend/src/models/Comision.ts` e `backend/src/models/Inscripcion.ts`, y utilidad `backend/src/utils/mapearAcademico.ts`.
   - Creación de rutas `backend/src/routes/comisiones.ts` (`/api/comisiones`, con cálculo de cupos en tiempo real) y `backend/src/routes/inscripciones.ts` (`/api/inscripciones`, alta y baja de inscripciones).
   - Actualización de `backend/src/routes/dashboard.ts`, `backend/src/controllers/usuarios.ts` / `routes/usuarios.ts`, `controllers/auth.ts` y montaje en `backend/server.ts`.
2. **Nuevas vistas y servicios en `frontend/`**
   - Creación de `frontend/src/services/academicoService.ts` para consumir dashboard, comisiones, inscripciones, historial y plan de estudios.
   - Creación de `frontend/src/pages/PerfilPage.tsx` (`/me`), `frontend/src/pages/InscripcionesPage.tsx` (`/inscripciones`), `frontend/src/pages/HistorialPage.tsx` (`/historial`) y `frontend/src/pages/PlanEstudiosPage.tsx` (`/plan-estudios`).
   - Actualización de `frontend/src/App.tsx`, `frontend/src/components/Layout.tsx`, `frontend/src/pages/DashboardPage.tsx`, `frontend/src/services/authService.ts` y `frontend/src/types/domain.ts`.
3. **Documentación**
   - Actualización completa de `README.md` con la guía y arquitectura del proyecto.

### Sesión 7 — Cobertura de Tests para Auth JWT, Comisiones, Inscripciones y Nuevas Vistas (Estado Actual)

1. **Tests nuevos en `backend/` (27 tests nuevos; total 51 tests en 14 archivos)**
   - `autenticar.test.ts` (4 tests) y `mapearAcademico.test.ts` (4 tests).
   - `auth.test.ts` (5 tests), `usuarios.test.ts` (3 tests), `dashboard.test.ts` (3 tests), `comisiones.test.ts` (2 tests) e `inscripciones.test.ts` (6 tests).
2. **Tests nuevos en `frontend/` (18 tests nuevos; total 40 tests en 10 archivos)**
   - `academicoService.test.ts` (5 tests).
   - `RegisterPage.test.tsx` (4 tests), `CompletarPerfilPage.test.tsx` (3 tests), `InscripcionesPage.test.tsx` (2 tests), `HistorialPage.test.tsx` (2 tests) y `PlanEstudiosPage.test.tsx` (2 tests).

---

## 3. Próximos Pasos (Pendientes)

- [x] Completar endpoints iniciales de autenticación, usuarios y dashboard en `backend/`.
- [x] Conectar `frontend/src/services/authService.ts` con la API real del backend.
- [x] Definir e implementar funcionalidades iniciales del alumno (perfil `/me`, inscripción y baja en comisiones con cupos en tiempo real, historial académico y plan de estudios).
- [x] Agregar y actualizar tests para las nuevas rutas/controladores del backend (`auth`, `dashboard`, `usuarios`, `comisiones`, `inscripciones`, `autenticar`, `mapearAcademico`) y las nuevas pantallas/servicios del frontend (`RegisterPage`, `CompletarPerfilPage`, `InscripcionesPage`, `HistorialPage`, `PlanEstudiosPage`, `academicoService`).
- [ ] Implementar vistas y endpoints para los roles **Docente** y **Administrador** (y futuras funcionalidades de materiales/entregas).
