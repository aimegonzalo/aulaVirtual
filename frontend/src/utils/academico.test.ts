import { describe, expect, it } from 'vitest';
import type { EstadoInscripcion, Inscripcion } from '../types/domain';
import {
  calcularCargaHoraria,
  calcularPromedio,
  obtenerIniciales,
  obtenerMateriasAprobadas,
  obtenerMateriasEnCurso,
} from './academico';

function crearInscripcion(
  id: number,
  estado: EstadoInscripcion,
  notaFinal: number | null,
  cargaHoraria = 4
): Inscripcion {
  return {
    id,
    fechaInscripcion: '2026-03-01',
    notaFinal,
    estado,
    comision: {
      id: 100 + id,
      codigo: `MAT-${id}`,
      anio: 2026,
      cuatrimestre: 1,
      cupoMaximo: 30,
      turno: 'NOCHE',
      materia: {
        id,
        nombre: `Materia ${id}`,
        cargaHoraria,
      },
    },
  };
}

describe('academico utils', () => {
  const inscripciones: Inscripcion[] = [
    crearInscripcion(1, 'ACTIVA', null, 6),
    crearInscripcion(2, 'REGULAR', null, 4),
    crearInscripcion(3, 'APROBADA', 8, 6),
    crearInscripcion(4, 'APROBADA', 9, 4),
    crearInscripcion(5, 'APROBADA', null, 4),
    crearInscripcion(6, 'LIBRE', 2, 4),
    crearInscripcion(7, 'BAJA', null, 4),
  ];

  it('filtra solo ACTIVA y REGULAR como materias en curso', () => {
    const enCurso = obtenerMateriasEnCurso(inscripciones);
    expect(enCurso.map((i) => i.id)).toEqual([1, 2]);
  });

  it('filtra solo APROBADA como materias aprobadas', () => {
    const aprobadas = obtenerMateriasAprobadas(inscripciones);
    expect(aprobadas.map((i) => i.id)).toEqual([3, 4, 5]);
  });

  it('calcula el promedio con 2 decimales ignorando aprobadas sin nota y materias no aprobadas', () => {
    expect(calcularPromedio(inscripciones)).toBe('8.50');
  });

  it('devuelve "—" cuando no hay notas válidas en materias aprobadas', () => {
    const sinNotas: Inscripcion[] = [
      crearInscripcion(1, 'ACTIVA', null, 6),
      crearInscripcion(2, 'APROBADA', null, 4),
      crearInscripcion(3, 'LIBRE', 3, 4),
    ];

    expect(calcularPromedio(sinNotas)).toBe('—');
    expect(calcularPromedio([])).toBe('—');
  });

  it('suma la carga horaria únicamente de las materias en curso', () => {
    expect(calcularCargaHoraria(inscripciones)).toBe(10);
    expect(calcularCargaHoraria([])).toBe(0);
  });

  it('genera iniciales en mayúsculas y tolera campos vacíos', () => {
    expect(obtenerIniciales('lucía', 'fernández')).toBe('LF');
    expect(obtenerIniciales('', 'Gómez')).toBe('G');
    expect(obtenerIniciales('', '')).toBe('');
  });
});
