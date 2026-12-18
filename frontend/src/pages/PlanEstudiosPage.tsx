import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, GraduationCap } from 'lucide-react';
import { asignarMiCarrera, getCarreras } from '../services/academicoService';
import { getDashboard } from '../services/authService';
import type { Alumno, Carrera, EntityId, Inscripcion } from '../types/domain';

function obtenerEstadoMateria(materiaId: EntityId, inscripciones: Inscripcion[]) {
  const relacionadas = inscripciones.filter(
    (i) => String(i.comision.materia.id) === String(materiaId)
  );
  if (relacionadas.some((i) => i.estado === 'APROBADA')) return 'Aprobada';
  if (relacionadas.some((i) => i.estado === 'ACTIVA' || i.estado === 'REGULAR')) {
    return 'En curso / Regular';
  }
  return 'Pendiente';
}

export function PlanEstudiosPage() {
  const [alumno, setAlumno] = useState<Alumno | null>(null);
  const [carrerasDisponibles, setCarrerasDisponibles] = useState<Carrera[]>([]);
  const [carreraElegida, setCarreraElegida] = useState<string>('');
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  async function cargarTodo() {
    setError('');
    try {
      const [dashboard, carreras] = await Promise.all([getDashboard(), getCarreras()]);
      setAlumno(dashboard);
      setCarrerasDisponibles(carreras);
      if (carreras.length > 0 && !carreraElegida) {
        setCarreraElegida(String(carreras[0].id));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar el plan de estudios.');
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarTodo();
  }, []);

  async function handleAsignarCarrera(e: React.FormEvent) {
    e.preventDefault();
    if (!carreraElegida) return;
    setGuardando(true);
    setError('');
    try {
      await asignarMiCarrera(carreraElegida);
      await cargarTodo();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo asignar la carrera.');
    } finally {
      setGuardando(false);
    }
  }

  if (cargando) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">Cargando plan de estudios...</p>;
  }

  const misCarreras = alumno?.carreras ?? [];
  const inscripciones = alumno?.inscripciones ?? [];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Plan de estudios</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Materias de tu carrera y tu avance actual.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300">
          {error}
        </div>
      )}

      {misCarreras.length === 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Todavía no tenés una carrera asignada
          </h2>
          {carrerasDisponibles.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              No hay carreras cargadas en la base de datos todavía.
            </p>
          ) : (
            <form onSubmit={handleAsignarCarrera} className="mt-4 flex flex-col gap-3 sm:flex-row">
              <select
                value={carreraElegida}
                onChange={(e) => setCarreraElegida(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {carrerasDisponibles.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.nombre}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={guardando}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {guardando ? 'Guardando...' : 'Elegir carrera'}
              </button>
            </form>
          )}
        </section>
      ) : (
        misCarreras.map((carrera) => (
          <section
            key={carrera.id}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="mb-4 flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{carrera.nombre}</h2>
            </div>

            {carrera.materias.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Esta carrera todavía no tiene materias cargadas.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {carrera.materias.map((materia) => {
                  const estado = obtenerEstadoMateria(materia.id, inscripciones);
                  return (
                    <li
                      key={materia.id}
                      className="flex items-center justify-between py-3 text-sm"
                    >
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">
                          {materia.nombre}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {materia.cargaHoraria} horas
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {estado === 'Aprobada' ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        ) : (
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                        )}
                        {estado}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        ))
      )}
    </div>
  );
}
