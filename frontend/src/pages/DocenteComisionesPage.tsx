import { useEffect, useState } from 'react';
import { Calendar, Clock, ExternalLink, FileText, Trash2, Users } from 'lucide-react';
import {
  calificarInscripcion,
  getComisionesDocente,
  getInscripcionesComision,
} from '../services/docenteService';
import {
  crearMaterial,
  eliminarMaterial,
  getMaterialesComision,
} from '../services/materialesService';
import type {
  Comision,
  EntityId,
  EstadoInscripcion,
  InscripcionDocente,
  Material,
  TipoMaterial,
} from '../types/domain';

const ESTADOS_DOCENTE: EstadoInscripcion[] = ['ACTIVA', 'REGULAR', 'APROBADA', 'LIBRE'];
const TIPOS_MATERIAL: TipoMaterial[] = ['PDF', 'LINK', 'VIDEO', 'PRESENTACION'];

interface BorradorNota {
  nota: string;
  estado: EstadoInscripcion;
}

export function DocenteComisionesPage() {
  const [comisiones, setComisiones] = useState<Comision[]>([]);
  const [comisionSeleccionada, setComisionSeleccionada] = useState<Comision | null>(null);
  const [inscripciones, setInscripciones] = useState<InscripcionDocente[]>([]);
  const [borradores, setBorradores] = useState<Record<string, BorradorNota>>({});
  const [cargando, setCargando] = useState(true);
  const [cargandoAlumnos, setCargandoAlumnos] = useState(false);
  const [guardandoId, setGuardandoId] = useState<EntityId | null>(null);
  const [materiales, setMateriales] = useState<Material[]>([]);
  const [tituloMat, setTituloMat] = useState('');
  const [tipoMat, setTipoMat] = useState<TipoMaterial>('LINK');
  const [urlMat, setUrlMat] = useState('');
  const [descMat, setDescMat] = useState('');
  const [subiendoMat, setSubiendoMat] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  useEffect(() => {
    getComisionesDocente()
      .then((lista) => {
        setComisiones(lista);
        if (lista.length > 0) {
          seleccionarComision(lista[0]);
        }
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'No se pudieron cargar tus comisiones.')
      )
      .finally(() => setCargando(false));
  }, []);

  async function seleccionarComision(comision: Comision) {
    setComisionSeleccionada(comision);
    setCargandoAlumnos(true);
    setError('');
    setExito('');
    try {
      const [lista, listaMateriales] = await Promise.all([
        getInscripcionesComision(comision.id),
        getMaterialesComision(comision.id),
      ]);
      setInscripciones(lista);
      setMateriales(listaMateriales);
      const iniciales: Record<string, BorradorNota> = {};
      for (const i of lista) {
        iniciales[String(i.id)] = {
          nota: i.notaFinal !== null ? String(i.notaFinal) : '',
          estado: i.estado,
        };
      }
      setBorradores(iniciales);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudieron cargar los alumnos.');
    } finally {
      setCargandoAlumnos(false);
    }
  }

  function actualizarBorrador(id: EntityId, campo: Partial<BorradorNota>) {
    const key = String(id);
    setBorradores((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...campo },
    }));
  }

  async function handleGuardar(inscripcionId: EntityId) {
    const borrador = borradores[String(inscripcionId)];
    if (!borrador) return;

    setError('');
    setExito('');
    setGuardandoId(inscripcionId);
    try {
      const notaFinal = borrador.nota.trim() === '' ? null : Number(borrador.nota);
      const actualizada = await calificarInscripcion(inscripcionId, {
        notaFinal,
        estado: borrador.estado,
      });
      setInscripciones((prev) => prev.map((i) => (i.id === actualizada.id ? actualizada : i)));
      setExito('Calificación guardada correctamente.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar la calificación.');
    } finally {
      setGuardandoId(null);
    }
  }

  if (cargando) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">Cargando comisiones...</p>;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Mis comisiones</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Seleccioná una comisión para ver los alumnos inscriptos y cargar sus calificaciones.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300">
          {error}
        </div>
      )}

      {exito && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/50 dark:text-emerald-300">
          {exito}
        </div>
      )}

      {comisiones.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          Todavía no tenés comisiones asignadas.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {comisiones.map((c) => {
              const activa = comisionSeleccionada?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => seleccionarComision(c)}
                  className={`rounded-2xl border p-5 text-left transition ${
                    activa
                      ? 'border-indigo-500 bg-indigo-50/50 shadow-sm dark:border-indigo-500 dark:bg-indigo-950/30'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-semibold text-slate-900 dark:text-white">
                      {c.materia.nombre}
                    </h2>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {c.codigo}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {c.anio} · {c.cuatrimestre}° cuat.
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {c.turno}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {comisionSeleccionada && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex items-center gap-2">
                <Users className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Alumnos inscriptos — {comisionSeleccionada.materia.nombre} ({comisionSeleccionada.codigo})
                </h2>
              </div>

              {cargandoAlumnos ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">Cargando alumnos...</p>
              ) : inscripciones.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No hay alumnos inscriptos en esta comisión todavía.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <tr>
                        <th className="py-3 pr-4">Alumno</th>
                        <th className="py-3 pr-4">DNI</th>
                        <th className="py-3 pr-4">Email</th>
                        <th className="py-3 pr-4">Nota (1-10)</th>
                        <th className="py-3 pr-4">Estado</th>
                        <th className="py-3">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {inscripciones.map((insc) => {
                        const borrador = borradores[String(insc.id)] ?? {
                          nota: '',
                          estado: insc.estado,
                        };
                        return (
                          <tr key={insc.id}>
                            <td className="py-3 pr-4 font-medium text-slate-900 dark:text-white">
                              {insc.alumno.nombre} {insc.alumno.apellido}
                            </td>
                            <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">
                              {insc.alumno.dni || '-'}
                            </td>
                            <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">
                              {insc.alumno.email}
                            </td>
                            <td className="py-3 pr-4">
                              <input
                                type="number"
                                min={1}
                                max={10}
                                step="0.5"
                                value={borrador.nota}
                                onChange={(e) =>
                                  actualizarBorrador(insc.id, { nota: e.target.value })
                                }
                                placeholder="-"
                                aria-label={`Nota de ${insc.alumno.nombre} ${insc.alumno.apellido}`}
                                className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                              />
                            </td>
                            <td className="py-3 pr-4">
                              <select
                                value={borrador.estado}
                                onChange={(e) =>
                                  actualizarBorrador(insc.id, {
                                    estado: e.target.value as EstadoInscripcion,
                                  })
                                }
                                aria-label={`Estado de ${insc.alumno.nombre} ${insc.alumno.apellido}`}
                                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                              >
                                {ESTADOS_DOCENTE.map((est) => (
                                  <option key={est} value={est}>
                                    {est}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-3">
                              <button
                                type="button"
                                disabled={guardandoId === insc.id}
                                onClick={() => handleGuardar(insc.id)}
                                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                              >
                                {guardandoId === insc.id ? 'Guardando...' : 'Guardar'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {comisionSeleccionada && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex items-center gap-2">
                <FileText className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Materiales de la comisión
                </h2>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!tituloMat.trim() || !urlMat.trim()) {
                    setError('El título y la URL del recurso son obligatorios.');
                    return;
                  }
                  setError('');
                  setExito('');
                  setSubiendoMat(true);
                  try {
                    const nuevo = await crearMaterial(comisionSeleccionada.id, {
                      titulo: tituloMat.trim(),
                      descripcion: descMat.trim(),
                      urlRecurso: urlMat.trim(),
                      tipo: tipoMat,
                    });
                    setMateriales((prev) => [nuevo, ...prev]);
                    setTituloMat('');
                    setUrlMat('');
                    setDescMat('');
                    setExito('Material publicado correctamente.');
                  } catch (err) {
                    setError(
                      err instanceof Error ? err.message : 'No se pudo publicar el material.'
                    );
                  } finally {
                    setSubiendoMat(false);
                  }
                }}
                className="mb-6 grid grid-cols-1 gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40 sm:grid-cols-2"
              >
                <input
                  type="text"
                  placeholder="Título del material *"
                  value={tituloMat}
                  onChange={(e) => setTituloMat(e.target.value)}
                  required
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
                <select
                  value={tipoMat}
                  onChange={(e) => setTipoMat(e.target.value as TipoMaterial)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  {TIPOS_MATERIAL.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <input
                  type="url"
                  placeholder="URL del recurso (https://...) *"
                  value={urlMat}
                  onChange={(e) => setUrlMat(e.target.value)}
                  required
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 sm:col-span-2"
                />
                <input
                  type="text"
                  placeholder="Descripción breve (opcional)"
                  value={descMat}
                  onChange={(e) => setDescMat(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 sm:col-span-2"
                />
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={subiendoMat}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {subiendoMat ? 'Publicando...' : 'Publicar material'}
                  </button>
                </div>
              </form>

              {materiales.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No hay materiales publicados en esta comisión todavía.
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
                          <span className="font-medium text-slate-900 dark:text-white">
                            {m.titulo}
                          </span>
                          <span className="rounded bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                            {m.tipo}
                          </span>
                        </div>
                        {m.descripcion && (
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {m.descripcion}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <a
                          href={m.urlRecurso}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-indigo-600 hover:bg-slate-50 dark:border-slate-700 dark:text-indigo-400 dark:hover:bg-slate-800"
                        >
                          Abrir <ExternalLink className="h-3 w-3" />
                        </a>
                        <button
                          type="button"
                          onClick={async () => {
                            setError('');
                            setExito('');
                            try {
                              await eliminarMaterial(m.id);
                              setMateriales((prev) => prev.filter((item) => item.id !== m.id));
                            } catch (err) {
                              setError(
                                err instanceof Error
                                  ? err.message
                                  : 'No se pudo eliminar el material.'
                              );
                            }
                          }}
                          aria-label={`Eliminar ${m.titulo}`}
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-rose-900/50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
