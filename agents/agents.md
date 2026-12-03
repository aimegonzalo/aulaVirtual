# AGENTS.md

## Proyecto

Aula virtual web, simple de usar para docentes, alumnos y administradores.
Estado: solo front end. El back end y la base de datos aún no están decididos.
Stack actual: React básico (JavaScript), sin librerías complejas.

## Contexto del desarrollador

Estoy aprendiendo React. Priorizá código claro y simple por encima de código "elegante".

- Explicá brevemente qué cambiaste y por qué, con el concepto de React involucrado.
- Si hay varias formas de hacer algo, mostrá la más simple y mencioná la otra en una línea.
- No introduzcas patrones avanzados (context complejo, reducers, HOCs, custom hooks elaborados) sin consultarme.

## Estructura del front

- `src/components/`: componentes reutilizables
- `src/pages/`: una carpeta o archivo por pantalla
- `src/services/`: acceso a datos (hoy simulados; mañana, el back real)
- `src/data/`: datos de ejemplo
- `src/styles/`: estilos

## Reglas de código

- Componentes de función con hooks. No clases.
- Un componente por archivo, nombre en PascalCase.
- Componentes chicos y con una sola responsabilidad.
- Los componentes NO acceden a datos directamente: usan funciones de `src/services/`.
- Comentarios solo donde expliquen el "por qué".

## Roles

- Alumno: ver cursos, materiales y entregas.
- Docente: gestionar sus cursos, materiales y corrección.
- Administrador: gestionar usuarios y cursos.
  Por ahora la autenticación y los permisos son simulados.

## Interfaz y UX

- Interfaz en español, textos claros y mensajes de error comprensibles.
- Navegación simple: pocas pantallas, acciones principales visibles.
- HTML semántico, labels en formularios, navegación con teclado.
- Diseño responsive (que funcione bien en celular).

## Preguntar antes de

- Agregar o actualizar dependencias.
- Cambiar la estructura de carpetas.
- Borrar archivos.
- Hacer commits o push.

## Nunca

- Commitear secretos ni archivos `.env`.
- Inventar endpoints o integraciones de back que no existen.
