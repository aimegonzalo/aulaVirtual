import type { Inscripcion } from '../types/domain';

/**
 * Filtra las inscripciones activas o regulares (materias que el alumno cursa actualmente).
 */
export function obtenerMateriasEnCurso(inscripciones: Inscripcion[]): Inscripcion[] {
  return inscripciones.filter(
    (inscripcion) => inscripcion.estado === 'ACTIVA' || inscripcion.estado === 'REGULAR'
  );
}

/**
 * Filtra las inscripciones con estado APROBADA.
 */
export function obtenerMateriasAprobadas(inscripciones: Inscripcion[]): Inscripcion[] {
  return inscripciones.filter((inscripcion) => inscripcion.estado === 'APROBADA');
}

/**
 * Calcula el promedio estimado con 2 decimales usando solo materias aprobadas con nota cargada.
 * Devuelve '—' cuando no hay notas válidas.
 */
export function calcularPromedio(inscripciones: Inscripcion[]): string {
  const notasValidas = obtenerMateriasAprobadas(inscripciones)
    .map((inscripcion) => inscripcion.notaFinal)
    .filter((nota): nota is number => nota !== null);

  if (notasValidas.length === 0) {
    return '—';
  }

  const suma = notasValidas.reduce((acumulado, nota) => acumulado + nota, 0);
  return (suma / notasValidas.length).toFixed(2);
}

/**
 * Suma la carga horaria semanal de las materias que están en curso.
 */
export function calcularCargaHoraria(inscripciones: Inscripcion[]): number {
  return obtenerMateriasEnCurso(inscripciones).reduce(
    (total, inscripcion) => total + inscripcion.comision.materia.cargaHoraria,
    0
  );
}

/**
 * Genera las iniciales en mayúsculas a partir del nombre y apellido del alumno.
 */
export function obtenerIniciales(nombre: string, apellido: string): string {
  return `${nombre[0] ?? ''}${apellido[0] ?? ''}`.toUpperCase();
}
