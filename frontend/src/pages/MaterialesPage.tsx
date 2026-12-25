import { useEffect, useState } from 'react';
import { ExternalLink, FileText } from 'lucide-react';
import { getMisInscripciones } from '../services/academicoService';
import { getMaterialesComision } from '../services/materialesService';
import type { Comision, Material } from '../types/domain';

interface ComisionConMateriales {
  comision: Comision;
  materiales: Material[];
}

export function MaterialesPage() {
  const [cursos, setCursos] = useState<ComisionConMateriales[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function cargar() {
      try {
        const inscripciones = await getMisInscripciones();
        const activas = inscripciones.filter((i) => i.estado !== 'BAJA');

        const resultados = await Promise.all(
          activas.map(async (insc) => ({
            comision: insc.comision,
            materiales: await getMaterialesComision(insc.comision.id),
          }))
        );
        setCursos(resultados);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudieron cargar los materiales.');
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, []);

  if (cargando) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">Cargando materiales...</p>;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Materiales de estudio
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Recursos publicados por tus docentes en las comisiones donde estás inscripto.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300">
          {error}
        </div>
      )}

      {cursos.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          Todavía no tenés inscripciones activas para ver materiales.
        </div>
      ) : (
        cursos.map(({ comision, materiales }) => (
          <section
            key={comision.id}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {comision.materia.nombre}
              </h2>
              <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {comision.codigo}
              </span>
            </div>

            {materiales.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Todavía no hay materiales publicados en esta comisión.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {materiales.map((m) => (
                  <li
                    key={m.id}
                    className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                        <span className="font-medium text-slate-900 dark:text-white">
                          {m.titulo}
                        </span>
                        <span className="rounded bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                          {m.tipo}
                        </span>
                      </div>
                      {m.descripcion && (
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {m.descripcion}
                        </p>
                      )}
                      <p className="mt-0.5 text-xs text-slate-400">
                        Publicado: {m.fechaPublicacion}
                      </p>
                    </div>

                    <a
                      href={m.urlRecurso}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-indigo-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-indigo-400 dark:hover:bg-slate-800"
                    >
                      Abrir recurso
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))
      )}
    </div>
  );
}
