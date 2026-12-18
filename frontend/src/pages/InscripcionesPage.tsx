import { useEffect, useState } from 'react';
import { BookOpen, Calendar, Clock } from 'lucide-react';
import {
  darseDeBaja,
  getComisiones,
  getMisInscripciones,
  inscribirse,
} from '../services/academicoService';
import type { Comision, EntityId, Inscripcion } from '../types/domain';

export function InscripcionesPage() {
  const [comisiones, setComisiones] = useState<Comision[]>([]);
  const [inscripciones, setInscripciones] = useState<Inscripcion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [procesandoId, setProcesandoId] = useState<EntityId | null>(null);
  const [error, setError] = useState('');

  async function cargarDatos() {
    setError('');
    try {
      const [listaComisiones, listaInscripciones] = await Promise.all([
        getComisiones(),
        getMisInscripciones(),
      ]);
      setComisiones(listaComisiones);
      setInscripciones(listaInscripciones);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudieron cargar las comisiones.');
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarDatos();
  }, []);

  async function handleInscribirse(comisionId: EntityId) {
    setError('');
    setProcesandoId(comisionId);
    try {
      await inscribirse(comisionId);
      await cargarDatos();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo realizar la inscripción.');
    } finally {
      setProcesandoId(null);
    }
  }

  async function handleBaja(inscripcionId: EntityId) {
    setError('');
    setProcesandoId(inscripcionId);
    try {
      await darseDeBaja(inscripcionId);
      await cargarDatos();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo dar de baja.');
    } finally {
      setProcesandoId(null);
    }
  }

  if (cargando) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">Cargando comisiones...</p>;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Inscripción a comisiones
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Elegí las comisiones disponibles para cursar o gestioná tus inscripciones activas.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300">
          {error}
        </div>
      )}

      {comisiones.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          Todavía no hay comisiones disponibles cargadas.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {comisiones.map((comision) => {
            const inscripcion = inscripciones.find(
              (i) => String(i.comision.id) === String(comision.id)
            );
            const estaInscripto = inscripcion && inscripcion.estado !== 'BAJA';
            const cuposDisponibles = comision.cuposDisponibles ?? comision.cupoMaximo;
            const sinCupo = cuposDisponibles <= 0;

            return (
              <div
                key={comision.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                      {comision.materia.nombre}
                    </h2>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {comision.codigo}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600 dark:text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-slate-400" />
                      {comision.anio} · {comision.cuatrimestre}° cuat.
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-slate-400" />
                      Turno {comision.turno.toLowerCase()}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <BookOpen className="h-4 w-4 text-slate-400" />
                      {comision.materia.cargaHoraria} hs
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="space-y-0.5">
                    {inscripcion && (
                      <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        Estado: {inscripcion.estado}
                      </p>
                    )}
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Cupos disponibles: {cuposDisponibles} / {comision.cupoMaximo}
                    </p>
                  </div>

                  {estaInscripto && inscripcion ? (
                    <button
                      type="button"
                      disabled={procesandoId === inscripcion.id}
                      onClick={() => handleBaja(inscripcion.id)}
                      className="rounded-lg border border-rose-200 px-3 py-1.5 text-sm font-medium text-rose-700 transition hover:bg-rose-50 disabled:opacity-60 dark:border-rose-900/50 dark:text-rose-300 dark:hover:bg-rose-950/40"
                    >
                      {procesandoId === inscripcion.id ? 'Procesando...' : 'Darme de baja'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={sinCupo || procesandoId === comision.id}
                      onClick={() => handleInscribirse(comision.id)}
                      className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {sinCupo
                        ? 'Sin cupo'
                        : procesandoId === comision.id
                          ? 'Inscribiendo...'
                          : 'Inscribirme'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
