import { useEffect, useState } from 'react';
import { IdCard, Mail, User } from 'lucide-react';
import { completarPerfil, getMe } from '../services/authService';
import type { Alumno } from '../types/domain';

interface PerfilPageProps {
  alumno: Alumno;
  onProfileUpdated: (alumno: Alumno) => void;
}

export function PerfilPage({ alumno, onProfileUpdated }: PerfilPageProps) {
  const [nombre, setNombre] = useState(alumno.nombre ?? '');
  const [apellido, setApellido] = useState(alumno.apellido ?? '');
  const [dni, setDni] = useState(alumno.dni ?? '');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  useEffect(() => {
    getMe()
      .then((perfil) => {
        setNombre(perfil.nombre ?? '');
        setApellido(perfil.apellido ?? '');
        setDni(perfil.dni ?? '');
        onProfileUpdated(perfil);
      })
      .catch(() => {
        // Mantiene los datos iniciales si falla la recarga
      });
  }, []);

  async function handleSubmit(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError('');
    setExito('');

    if (!nombre.trim() || !apellido.trim() || !dni.trim()) {
      setError('Nombre, apellido y DNI son obligatorios.');
      return;
    }

    setCargando(true);
    try {
      const actualizado = await completarPerfil({
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        dni: dni.trim(),
      });
      onProfileUpdated(actualizado);
      setExito('Datos actualizados correctamente.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudieron actualizar tus datos.');
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Mi perfil</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Consultá o actualizá tus datos personales.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <form onSubmit={handleSubmit} className="space-y-5">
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

          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Email institucional
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="email"
                type="email"
                value={alumno.email}
                disabled
                className="w-full rounded-lg border border-slate-200 bg-slate-100 py-2.5 pl-10 pr-3 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="nombre"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Nombre
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="nombre"
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="apellido"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Apellido
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="apellido"
                type="text"
                required
                value={apellido}
                onChange={(e) => setApellido(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="dni"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              DNI
            </label>
            <div className="relative">
              <IdCard className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="dni"
                type="text"
                required
                value={dni}
                onChange={(e) => setDni(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={cargando}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-60 dark:focus:ring-offset-slate-900"
          >
            {cargando ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </form>
      </section>
    </div>
  );
}
