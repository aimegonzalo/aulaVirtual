import { useEffect, useState } from 'react';
import { getCarreras, getComisiones } from '../services/academicoService';
import {
  actualizarUsuarioAdmin,
  agregarMateriaACarrera,
  asignarDocenteComision,
  crearCarrera,
  crearComision,
  crearMateria,
  getMaterias,
  getUsuariosAdmin,
  type UsuarioAdmin,
} from '../services/adminService';
import type { Carrera, Comision, Materia, RolUsuario, Turno } from '../types/domain';

type Pestana = 'usuarios' | 'academico' | 'comisiones';
const ROLES: RolUsuario[] = ['alumno', 'docente', 'admin'];
const TURNOS: Turno[] = ['MAÑANA', 'TARDE', 'NOCHE'];

export function AdminPage() {
  const [pestana, setPestana] = useState<Pestana>('usuarios');
  const [usuarios, setUsuarios] = useState<UsuarioAdmin[]>([]);
  const [carreras, setCarreras] = useState<Carrera[]>([]);
  const [materias, setMaterias] = useState<Materia[]>([]);
  const [comisiones, setComisiones] = useState<Comision[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  // Formularios
  const [nombreMateria, setNombreMateria] = useState('');
  const [cargaHoraria, setCargaHoraria] = useState('64');
  const [nombreCarrera, setNombreCarrera] = useState('');
  const [carreraVincular, setCarreraVincular] = useState('');
  const [materiaVincular, setMateriaVincular] = useState('');

  const [codigoCom, setCodigoCom] = useState('');
  const [anioCom, setAnioCom] = useState(String(new Date().getFullYear()));
  const [cuatCom, setCuatCom] = useState('1');
  const [cupoCom, setCupoCom] = useState('30');
  const [turnoCom, setTurnoCom] = useState<Turno>('MAÑANA');
  const [materiaCom, setMateriaCom] = useState('');
  const [docenteCom, setDocenteCom] = useState('');

  async function cargarTodo() {
    setError('');
    try {
      const [u, c, m, com] = await Promise.all([
        getUsuariosAdmin(),
        getCarreras(),
        getMaterias(),
        getComisiones(),
      ]);
      setUsuarios(u);
      setCarreras(c);
      setMaterias(m);
      setComisiones(com);
      if (c.length > 0 && !carreraVincular) setCarreraVincular(String(c[0].id));
      if (m.length > 0 && !materiaVincular) setMateriaVincular(String(m[0].id));
      if (m.length > 0 && !materiaCom) setMateriaCom(String(m[0].id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudieron cargar los datos.');
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarTodo();
  }, []);

  const docentes = usuarios.filter((u) => u.rol === 'docente');

  if (cargando) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">Cargando panel...</p>;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Panel de Administración
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Gestioná usuarios, roles, carreras, materias y comisiones.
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

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['usuarios', 'Usuarios'],
            ['academico', 'Carreras y Materias'],
            ['comisiones', 'Comisiones'],
          ] as Array<[Pestana, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setPestana(key);
              setError('');
              setExito('');
            }}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              pestana === key
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {pestana === 'usuarios' && (
        <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <tr>
                <th className="py-3 pr-4">Usuario</th>
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">Rol</th>
                <th className="py-3 pr-4">Estado</th>
                <th className="py-3">Asignar carrera</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {usuarios.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 pr-4 font-medium text-slate-900 dark:text-white">
                    {u.nombre || u.apellido ? `${u.nombre} ${u.apellido}` : 'Sin completar'}
                  </td>
                  <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">{u.email}</td>
                  <td className="py-3 pr-4">
                    <select
                      value={u.rol}
                      aria-label={`Rol de ${u.email}`}
                      onChange={async (e) => {
                        setError('');
                        setExito('');
                        try {
                          const actualizado = await actualizarUsuarioAdmin(u.id, {
                            rol: e.target.value as RolUsuario,
                          });
                          setUsuarios((prev) =>
                            prev.map((item) => (item.id === u.id ? actualizado : item))
                          );
                          setExito(`Rol de ${u.email} actualizado.`);
                        } catch (err) {
                          setError(err instanceof Error ? err.message : 'Error al cambiar rol.');
                        }
                      }}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-sm dark:border-slate-700 dark:bg-slate-800"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 pr-4">
                    <button
                      type="button"
                      onClick={async () => {
                        setError('');
                        setExito('');
                        try {
                          const actualizado = await actualizarUsuarioAdmin(u.id, {
                            activo: !u.activo,
                          });
                          setUsuarios((prev) =>
                            prev.map((item) => (item.id === u.id ? actualizado : item))
                          );
                        } catch (err) {
                          setError(err instanceof Error ? err.message : 'Error al cambiar estado.');
                        }
                      }}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        u.activo
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                      }`}
                    >
                      {u.activo ? 'Activo' : 'Inactivo'}
                    </button>
                  </td>
                  <td className="py-3">
                    {carreras.length === 0 ? (
                      <span className="text-xs text-slate-400">Sin carreras</span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <select
                          defaultValue=""
                          aria-label={`Asignar carrera a ${u.email}`}
                          onChange={async (e) => {
                            if (!e.target.value) return;
                            setError('');
                            setExito('');
                            try {
                              const actualizado = await actualizarUsuarioAdmin(u.id, {
                                carreraId: e.target.value,
                              });
                              setUsuarios((prev) =>
                                prev.map((item) => (item.id === u.id ? actualizado : item))
                              );
                              setExito(`Carrera asignada a ${u.email}.`);
                            } catch (err) {
                              setError(
                                err instanceof Error ? err.message : 'Error al asignar carrera.'
                              );
                            }
                            e.target.value = '';
                          }}
                          className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
                        >
                          <option value="">+ Agregar carrera</option>
                          {carreras.map((c) => (
                            <option key={c.id} value={String(c.id)}>
                              {c.nombre}
                            </option>
                          ))}
                        </select>
                        <span className="text-xs text-slate-500">
                          ({u.carreras.length})
                        </span>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {pestana === 'academico' && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">Crear Materia</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setError('');
                setExito('');
                try {
                  await crearMateria({
                    nombre: nombreMateria.trim(),
                    cargaHoraria: Number(cargaHoraria),
                  });
                  setNombreMateria('');
                  setExito('Materia creada.');
                  await cargarTodo();
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Error al crear materia.');
                }
              }}
              className="space-y-3"
            >
              <input
                type="text"
                placeholder="Nombre de la materia"
                required
                value={nombreMateria}
                onChange={(e) => setNombreMateria(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="number"
                min={1}
                placeholder="Carga horaria"
                required
                value={cargaHoraria}
                onChange={(e) => setCargaHoraria(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Crear materia
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">Crear Carrera</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setError('');
                setExito('');
                try {
                  await crearCarrera(nombreCarrera.trim());
                  setNombreCarrera('');
                  setExito('Carrera creada.');
                  await cargarTodo();
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Error al crear carrera.');
                }
              }}
              className="space-y-3"
            >
              <input
                type="text"
                placeholder="Nombre de la carrera"
                required
                value={nombreCarrera}
                onChange={(e) => setNombreCarrera(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Crear carrera
              </button>
            </form>

            {carreras.length > 0 && materias.length > 0 && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setError('');
                  setExito('');
                  try {
                    await agregarMateriaACarrera(carreraVincular, materiaVincular);
                    setExito('Materia agregada a la carrera.');
                    await cargarTodo();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : 'Error al vincular materia.');
                  }
                }}
                className="mt-6 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800"
              >
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Agregar materia a una carrera
                </h3>
                <select
                  value={carreraVincular}
                  onChange={(e) => setCarreraVincular(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  {carreras.map((c) => (
                    <option key={c.id} value={String(c.id)}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
                <select
                  value={materiaVincular}
                  onChange={(e) => setMateriaVincular(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  {materias.map((m) => (
                    <option key={m.id} value={String(m.id)}>
                      {m.nombre}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="rounded-lg border border-indigo-600 px-4 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/30"
                >
                  Vincular materia
                </button>
              </form>
            )}
          </section>
        </div>
      )}

      {pestana === 'comisiones' && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">
              Crear Comisión
            </h2>
            {materias.length === 0 ? (
              <p className="text-sm text-slate-500">Primero creá al menos una materia.</p>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setError('');
                  setExito('');
                  try {
                    await crearComision({
                      codigo: codigoCom.trim(),
                      anio: Number(anioCom),
                      cuatrimestre: Number(cuatCom),
                      cupoMaximo: Number(cupoCom),
                      turno: turnoCom,
                      materia: materiaCom,
                      ...(docenteCom ? { docente: docenteCom } : {}),
                    });
                    setCodigoCom('');
                    setExito('Comisión creada correctamente.');
                    await cargarTodo();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : 'Error al crear comisión.');
                  }
                }}
                className="grid grid-cols-1 gap-3 sm:grid-cols-3"
              >
                <input
                  type="text"
                  placeholder="Código (ej: PROG1-M1)"
                  required
                  value={codigoCom}
                  onChange={(e) => setCodigoCom(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
                <select
                  value={materiaCom}
                  onChange={(e) => setMateriaCom(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  {materias.map((m) => (
                    <option key={m.id} value={String(m.id)}>
                      {m.nombre}
                    </option>
                  ))}
                </select>
                <select
                  value={turnoCom}
                  onChange={(e) => setTurnoCom(e.target.value as Turno)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  {TURNOS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={2000}
                  value={anioCom}
                  onChange={(e) => setAnioCom(e.target.value)}
                  placeholder="Año"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
                <select
                  value={cuatCom}
                  onChange={(e) => setCuatCom(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="1">1° Cuatrimestre</option>
                  <option value="2">2° Cuatrimestre</option>
                </select>
                <input
                  type="number"
                  min={1}
                  value={cupoCom}
                  onChange={(e) => setCupoCom(e.target.value)}
                  placeholder="Cupo máximo"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
                <select
                  value={docenteCom}
                  onChange={(e) => setDocenteCom(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 sm:col-span-2"
                >
                  <option value="">Sin docente asignado</option>
                  {docentes.map((d) => (
                    <option key={d.id} value={String(d.id)}>
                      {d.nombre} {d.apellido} ({d.email})
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Crear comisión
                </button>
              </form>
            )}
          </section>

          <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">
              Comisiones existentes
            </h2>
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <tr>
                  <th className="py-3 pr-4">Código</th>
                  <th className="py-3 pr-4">Materia</th>
                  <th className="py-3 pr-4">Turno</th>
                  <th className="py-3">Asignar docente</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {comisiones.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 pr-4 font-medium">{c.codigo}</td>
                    <td className="py-3 pr-4">{c.materia.nombre}</td>
                    <td className="py-3 pr-4">{c.turno}</td>
                    <td className="py-3">
                      <select
                        defaultValue=""
                        onChange={async (e) => {
                          setError('');
                          setExito('');
                          try {
                            await asignarDocenteComision(c.id, e.target.value || null);
                            setExito(`Docente actualizado en ${c.codigo}.`);
                          } catch (err) {
                            setError(
                              err instanceof Error ? err.message : 'Error al asignar docente.'
                            );
                          }
                        }}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
                      >
                        <option value="">Elegir docente...</option>
                        {docentes.map((d) => (
                          <option key={d.id} value={String(d.id)}>
                            {d.nombre} {d.apellido} ({d.email})
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      )}
    </div>
  );
}
