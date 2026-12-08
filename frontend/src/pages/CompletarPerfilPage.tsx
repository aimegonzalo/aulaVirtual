import { useState } from 'react';
import { GraduationCap, IdCard, LogOut, User } from 'lucide-react';
import { completarPerfil } from '../services/authService';
import type { Alumno } from '../types/domain';

interface CompletarPerfilPageProps {
  alumno: Alumno;
  onProfileCompleted: (alumno: Alumno) => void;
  onLogout: () => void;
}

export function CompletarPerfilPage({
  alumno,
  onProfileCompleted,
  onLogout,
}: CompletarPerfilPageProps) {
  const [nombre, setNombre] = useState(alumno.nombre ?? '');
  const [apellido, setApellido] = useState(alumno.apellido ?? '');
  const [dni, setDni] = useState(alumno.dni ?? '');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function handleSubmit(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError('');

    if (!nombre.trim() || !apellido.trim() || !dni.trim()) {
      setError('Por favor completá tu nombre, apellido y DNI para continuar.');
      return;
    }

    setCargando(true);
    try {
      const actualizado = await completarPerfil({
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        dni: dni.trim(),
      });
      onProfileCompleted(actualizado);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Ocurrió un error al guardar tus datos.');
      }
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4 py-12 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <GraduationCap className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Completá tus datos
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Ingresá tu información personal para acceder al aula virtual ({alumno.email})
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="nombre"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Nombre *
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="nombre"
                type="text"
                required
                placeholder="Ej: Lucía"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="apellido"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Apellido *
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="apellido"
                type="text"
                required
                placeholder="Ej: Fernández"
                value={apellido}
                onChange={(e) => setApellido(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="dni"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              DNI *
            </label>
            <div className="relative">
              <IdCard className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="dni"
                type="text"
                required
                placeholder="Ej: 40123456"
                value={dni}
                onChange={(e) => setDni(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={cargando}
            className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-60 dark:focus:ring-offset-slate-900"
          >
            {cargando ? 'Guardando...' : 'Guardar y continuar'}
          </button>
        </form>

        <button
          type="button"
          onClick={onLogout}
          className="mt-4 flex w-full items-center justify-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
        >
          <LogOut className="h-4 w-4" />
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}
