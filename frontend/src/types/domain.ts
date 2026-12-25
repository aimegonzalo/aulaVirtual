/**
 * Tipos e interfaces del dominio basados en el diagrama `aulaVirtual.uxf`.
 *
 * En TypeScript:
 * - `type` se usa acá para definir listas cerradas de valores permitidos (como los enums del UML).
 * - `interface` define la "forma" o estructura que debe tener un objeto (qué propiedades tiene y de qué tipo).
 */

/** Turnos posibles de cursada (equivale al enum <<Turno>> del UML) */
export type Turno = 'MAÑANA' | 'TARDE' | 'NOCHE';

/** Estados posibles de una inscripción (equivale al enum <<EstadoInscripcion>> del UML) */
export type EstadoInscripcion = 'ACTIVA' | 'REGULAR' | 'APROBADA' | 'LIBRE' | 'BAJA';

export type EntityId = string | number;
export type RolUsuario = 'alumno' | 'docente' | 'admin';
export type TipoMaterial = 'PDF' | 'LINK' | 'VIDEO' | 'PRESENTACION';

/** Representa una materia del plan de estudios */
export interface Materia {
  id: EntityId;
  nombre: string;
  cargaHoraria: number;
}

/** Representa una carrera universitaria y las materias que la componen */
export interface Carrera {
  id: EntityId;
  nombre: string;
  materias: Materia[];
}

/** Representa una comisión específica donde se dicta una materia */
export interface Comision {
  id: EntityId;
  codigo: string;
  anio: number;
  cuatrimestre: number;
  cupoMaximo: number;
  cuposDisponibles?: number;
  turno: Turno;
  materia: Materia;
}

/** Representa la inscripción de un alumno a una comisión */
export interface Inscripcion {
  id: EntityId;
  fechaInscripcion: string; // Formato ISO: "YYYY-MM-DD" (equivale a LocalDate en el UML)
  notaFinal: number | null; // null cuando la materia todavía no tiene nota final cargada
  comision: Comision;
  estado: EstadoInscripcion;
}

/** Representa al alumno universitario con sus carreras e inscripciones */
export interface Alumno {
  id: EntityId;
  nombre: string;
  apellido: string;
  email: string;
  activo: boolean;
  dni: string;
  rol?: RolUsuario;
  perfilCompleto?: boolean;
  carreras: Carrera[];
  inscripciones: Inscripcion[];
}

/** Material de estudio publicado en una comisión */
export interface Material {
  id: EntityId;
  titulo: string;
  descripcion: string;
  urlRecurso: string;
  fechaPublicacion: string;
  tipo: TipoMaterial;
}

/** Inscripción vista desde el portal del docente para calificar */
export interface InscripcionDocente {
  id: EntityId;
  fechaInscripcion: string;
  notaFinal: number | null;
  estado: EstadoInscripcion;
  alumno: {
    id: EntityId;
    nombre: string;
    apellido: string;
    email: string;
    dni: string;
  };
}
