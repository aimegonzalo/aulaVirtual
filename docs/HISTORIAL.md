# Historial y Contexto del Proyecto: Aula Virtual

Este archivo funciona como registro vivo del proyecto para mantener contexto de las decisiones tomadas, la arquitectura actual y lo que falta implementar. Se irá actualizando en cada avance.

---

## 1. Contexto y Decisiones de Arquitectura

- **Modelo base**: Diagrama UML en [aulaVirtual.uxf](../aulaVirtual.uxf) (`Alumno`, `Carrera`, `Materia`, `Comision`, `Inscripcion`, `Turno`, `EstadoInscripcion`).
- **Estructura del repositorio**:
  - `frontend/`: Aplicación web en **React + Vite + TypeScript + Tailwind CSS v4**.
  - `backend/`: *(Pendiente)* Se agregará más adelante junto con la base de datos.
  - `docs/`: Documentación e historial del proyecto.
- **Convenciones de código (Frontend)**:
  - React simple con `useState` y paso de `props` desde `App.tsx` (sin `Context` ni hooks complejos).
  - Rutas con `react-router-dom` (`/login` y `/dashboard`).
  - TypeScript básico (`type` e `interface` simples) comentado en español.
  - Capa `src/services/` desacoplada para poder reemplazar los datos mock por llamadas reales (`fetch`) al backend sin reestructurar las pantallas.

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

---

## 3. Próximos Pasos (Pendientes)

- [ ] Definir e implementar funcionalidades adicionales del alumno (por ejemplo: inscripción a comisiones, baja de materias, historial académico completo).
- [ ] Crear la carpeta `backend/` y definir el stack de servidor y base de datos.
- [ ] Reemplazar la lógica mock de `frontend/src/services/` por peticiones reales a la API del backend.
