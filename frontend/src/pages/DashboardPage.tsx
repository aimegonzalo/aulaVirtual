import { useEffect, useState } from 'react';
import { Award, BookOpen, Clock, GraduationCap, IdCard, Mail } from 'lucide-react';
import { getDashboard } from '../services/authService';
import type { Alumno, EstadoInscripcion, Turno } from '../types/domain';
import {
  calcularCargaHoraria,
  calcularPromedio,
  obtenerIniciales,
  obtenerMateriasAprobadas,
  obtenerMateriasEnCurso,
} from '../utils/academico';

interface DashboardPageProps {
  alumno: Alumno;
}

/** Devuelve clases de color según el estado de la inscripción */
function obtenerEstiloEstado(estado: EstadoInscripcion): string {
  switch (estado) {
    case 'ACTIVA':
      return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300';
    case 'REGULAR':
      return 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300';
    case 'APROBADA':
      return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300';
    case 'LIBRE':
      return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300';
    case 'BAJA':
      return 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300';
  }
}

/** Formatea el turno para mostrarlo más prolijo en la interfaz */
function formatearTurno(turno: Turno): string {
  switch (turno) {
    case 'MAÑANA':
      return 'Mañana';
    case 'TARDE':
      return 'Tarde';
    case 'NOCHE':
      return 'Noche';
  }
}

export function DashboardPage({ alumno }: DashboardPageProps) {
  const [datosAlumno, setDatosAlumno] = useState<Alumno>(alumno);

  useEffect(() => {
    getDashboard()
      .then((data) => setDatosAlumno(data))
      .catch(() => {
        // Si falla o no hay token en tests, mantiene los datos iniciales de props
      });
  }, []);

  const inscripciones = datosAlumno.inscripciones ?? [];
  const materiasEnCurso = obtenerMateriasEnCurso(inscripciones);
  const materiasAprobadas = obtenerMateriasAprobadas(inscripciones);
  const promedio = calcularPromedio(inscripciones);
  const cargaHorariaActual = calcularCargaHoraria(inscripciones);
  const iniciales = obtenerIniciales(datosAlumno.nombre || datosAlumno.email, datosAlumno.apellido || '');

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Bloque 1: Tarjeta de Perfil del Alumno */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-bold text-white shadow-sm">
              {iniciales}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
                  {datosAlumno.nombre} {datosAlumno.apellido}
                </h1>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    datosAlumno.activo
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                  }`}
                >
                  {datosAlumno.activo ? 'Alumno activo' : 'Inactivo'}
                </span>
              </div>

              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <IdCard className="h-4 w-4 text-slate-400" />
                  DNI {datosAlumno.dni || 'Sin DNI'}
                </span>
                <span className="flex items-center gap-1.5">
                  <Mail className="h-4 w-4 text-slate-400" />
                  {datosAlumno.email}
                </span>
              </div>
            </div>
          </div>

          {/* Carreras en las que está inscripto */}
          <div className="flex flex-col items-start sm:items-end">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Carrera actual
            </span>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {(datosAlumno.carreras ?? []).length === 0 ? (
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  Sin carreras asignadas todavía
                </span>
              ) : (
                (datosAlumno.carreras ?? []).map((carrera) => (
                  <span
                    key={carrera.id}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <GraduationCap className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    {carrera.nombre}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Bloque 2: KPIs / Resumen Rápido */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Materias en curso
            </p>
            <BookOpen className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <p className="mt-2 text-3xl font-bold">{materiasEnCurso.length}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Materias aprobadas
            </p>
            <Award className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-2 text-3xl font-bold">{materiasAprobadas.length}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Promedio estimado
            </p>
            <GraduationCap className="h-5 w-5 text-sky-600 dark:text-sky-400" />
          </div>
          <p className="mt-2 text-3xl font-bold">{promedio}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Carga horaria actual
            </p>
            <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          </div>
          <p className="mt-2 text-3xl font-bold">{cargaHorariaActual} hs</p>
        </div>
      </section>

      {/* Bloque 3: Listado de Materias en Curso */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h2 className="text-lg font-semibold">Materias en curso</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Comisiones en las que estás cursando actualmente
          </p>
        </div>

        {materiasEnCurso.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No tenés materias en curso en este momento.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">Materia</th>
                  <th className="px-6 py-3.5 font-semibold">Comisión</th>
                  <th className="px-6 py-3.5 font-semibold">Período</th>
                  <th className="px-6 py-3.5 font-semibold">Turno</th>
                  <th className="px-6 py-3.5 font-semibold">Carga horaria</th>
                  <th className="px-6 py-3.5 font-semibold">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {materiasEnCurso.map((inscripcion) => (
                  <tr
                    key={inscripcion.id}
                    className="transition hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">
                      {inscripcion.comision.materia.nombre}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                      {inscripcion.comision.codigo}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                      {inscripcion.comision.anio} · {inscripcion.comision.cuatrimestre}° Cuat.
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                      {formatearTurno(inscripcion.comision.turno)}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                      {inscripcion.comision.materia.cargaHoraria} hs
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${obtenerEstiloEstado(
                          inscripcion.estado
                        )}`}
                      >
                        {inscripcion.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
