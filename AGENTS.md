# AGENTS.md

## Proyecto

Aula virtual web, simple de usar para docentes, alumnos y administradores.
Estructura separada en dos aplicaciones dentro del mismo repositorio:
- `frontend/`: React 19 + TypeScript + Vite + Tailwind CSS v4.
- `backend/`: Node.js + Express 5 + Mongoose 9 (MongoDB).
- `docs/`: Diagrama UML y registro vivo del proyecto ([HISTORIAL.md](docs/HISTORIAL.md)).

## Contexto del desarrollador

Estoy aprendiendo React y desarrollo full-stack. Priorizá código claro y simple por encima de código "elegante".

- Explicá brevemente qué cambiaste y por qué, con el concepto involucrado.
- Si hay varias formas de hacer algo, mostrá la más simple y mencioná la otra en una línea.
- No introduzcas patrones avanzados (context complejo, reducers, HOCs, custom hooks elaborados) sin consultarme.

## Roles del dominio

- **Alumno**: ver cursos, materiales, inscripciones y entregas.
- **Docente**: gestionar sus cursos, materiales y corrección.
- **Administrador**: gestionar usuarios, carreras y cursos.
  *(Mientras no esté conectada la autenticación real en backend, los permisos en frontend son simulados).*

## Interfaz y UX

- Interfaz en español, textos claros y mensajes de error comprensibles.
- Navegación simple: pocas pantallas, acciones principales visibles.
- HTML semántico, `label` en formularios, navegación con teclado.
- Diseño responsive (que funcione bien en celular).

## Preguntar antes de

- Agregar o actualizar dependencias.
- Cambiar la estructura de carpetas.
- Borrar archivos.
- Hacer commits o push.

## Nunca

- Commitear secretos ni archivos `.env`.
- Inventar endpoints o integraciones de back que no existen.
