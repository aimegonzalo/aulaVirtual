import type { Alumno, Carrera, Comision, Materia } from '../types/domain';

/**
 * Datos de prueba (mock) para simular la base de datos mientras desarrollamos el frontend.
 * Más adelante estos datos vendrán de una API / backend real.
 */

const materiasSistemas: Materia[] = [
  { id: 1, nombre: 'Fundamentos de Programación', cargaHoraria: 6 },
  { id: 2, nombre: 'Bases de Datos I', cargaHoraria: 4 },
  { id: 3, nombre: 'Programación Web', cargaHoraria: 6 },
  { id: 4, nombre: 'Sistemas Operativos', cargaHoraria: 4 },
  { id: 5, nombre: 'Matemática Discreta', cargaHoraria: 4 },
];

const carreraAnalista: Carrera = {
  id: 1,
  nombre: 'Analista de Sistemas',
  materias: materiasSistemas,
};

const comisiones: Comision[] = [
  {
    id: 101,
    codigo: 'PROG-1A',
    anio: 2026,
    cuatrimestre: 1,
    cupoMaximo: 35,
    turno: 'NOCHE',
    materia: materiasSistemas[0],
  },
  {
    id: 102,
    codigo: 'MAT-1B',
    anio: 2026,
    cuatrimestre: 1,
    cupoMaximo: 40,
    turno: 'TARDE',
    materia: materiasSistemas[4],
  },
  {
    id: 103,
    codigo: 'BD-2A',
    anio: 2026,
    cuatrimestre: 2,
    cupoMaximo: 30,
    turno: 'NOCHE',
    materia: materiasSistemas[1],
  },
  {
    id: 104,
    codigo: 'WEB-2B',
    anio: 2026,
    cuatrimestre: 2,
    cupoMaximo: 30,
    turno: 'MAÑANA',
    materia: materiasSistemas[2],
  },
  {
    id: 105,
    codigo: 'SO-2A',
    anio: 2026,
    cuatrimestre: 2,
    cupoMaximo: 35,
    turno: 'NOCHE',
    materia: materiasSistemas[3],
  },
];

/** Alumno de ejemplo que cumple con la interfaz `Alumno` */
export const MOCK_ALUMNO: Alumno = {
  id: 1,
  nombre: 'Lucía',
  apellido: 'Fernández',
  email: 'lucia.fernandez@universidad.edu.ar',
  activo: true,
  dni: '42.158.930',
  carreras: [carreraAnalista],
  inscripciones: [
    // Materias ya aprobadas (sirven para calcular KPIs y promedio)
    {
      id: 1,
      fechaInscripcion: '2026-03-02',
      notaFinal: 9,
      comision: comisiones[0],
      estado: 'APROBADA',
    },
    {
      id: 2,
      fechaInscripcion: '2026-03-02',
      notaFinal: 8,
      comision: comisiones[1],
      estado: 'APROBADA',
    },
    // Materias actualmente en curso
    {
      id: 3,
      fechaInscripcion: '2026-08-05',
      notaFinal: null,
      comision: comisiones[2],
      estado: 'ACTIVA',
    },
    {
      id: 4,
      fechaInscripcion: '2026-08-05',
      notaFinal: null,
      comision: comisiones[3],
      estado: 'ACTIVA',
    },
    {
      id: 5,
      fechaInscripcion: '2026-08-06',
      notaFinal: null,
      comision: comisiones[4],
      estado: 'REGULAR',
    },
  ],
};

/** Credenciales de demostración para probar la pantalla de Login */
export const DEMO_CREDENTIALS = {
  email: MOCK_ALUMNO.email,
  password: '123456',
};
