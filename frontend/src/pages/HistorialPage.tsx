import { useEffect, useState } from 'react';
import { getMisInscripciones } from '../services/academicoService';
import type { EstadoInscripcion, Inscripcion } from '../types/domain';
import { calcularPromedio, obtenerMateriasAprobadas } from '../utils/academico';

type FiltroEstado = 'TODAS' | EstadoInscripcion;

const ESTADOS: FiltroEstado[] = ['TODAS', 'ACTIVA', 'REGULAR', 'APROBADA', 'LIBRE', 'BAJA'];

export function HistorialPage() {
  const [inscripciones, setInscripciones] = useState<Inscripcion[]>([]);
  const [filtro, setFiltro] = useState<FiltroEstado>('TODAS');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getMisInscripciones()
      .then((lista) => setInscripciones(lista))
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'No se pudo cargar el historial académico.')
      )
      .finally(() => setCargando(false));
  }, []);

  const filtradas =
    filtro === 'TODAS' ? inscripciones : inscripciones.filter((i) => i.estado === filtro);
  const aprobadas = obtenerMateriasAprobadas(inscripciones);
  const promedio = calcularPromedio(inscripciones);

  if (cargando) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">Cargando historial...</p>;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Historial académico
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Todas tus inscripciones, estados y notas finales.
          </p>
        </div>
        <div className="flex gap-4 text-sm text-slate-600 dark:text-slate-300">
          <span>
            Aprobadas: <strong>{aprobadas.length}</strong>
          </span>
          <span>
            Promedio: <strong>{promedio !== null ? promedio : '-'}</strong>
          </span>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {ESTADOS.map((estado) => (
          <button
            key={estado}
            type="button"
            onClick={() => setFiltro(estado)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              filtro === estado
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {estado}
          </button>
        ))}
      </div>

      {filtradas.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          No hay inscripciones para mostrar en este filtro.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Materia</th>
                <th className="px-4 py-3">Comisión</th>
                <th className="px-4 py-3">Período</th>
                <th className="px-4 py-3">Fecha insc.</th>
                <th className="px-4 py-3">Nota final</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtradas.map((insc) => (
                <tr key={insc.id}>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                    {insc.comision.materia.nombre}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {insc.comision.codigo}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {insc.comision.anio} · {insc.comision.cuatrimestre}° cuat.
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {insc.fechaInscripcion}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                    {insc.notaFinal !== null ? insc.notaFinal : '-'}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {insc.estado}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
