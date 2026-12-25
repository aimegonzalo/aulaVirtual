import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, BookPlus, FileText, GraduationCap, History, LayoutDashboard, LogOut, Menu, Moon, Shield, Sun, User, X } from 'lucide-react';
import type { Alumno } from '../types/domain';

interface LayoutProps {
  alumno: Alumno;
  modoOscuro: boolean;
  onToggleModoOscuro: () => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export function Layout({
  alumno,
  modoOscuro,
  onToggleModoOscuro,
  onLogout,
  children,
}: LayoutProps) {
  // Controla si el menú lateral está abierto en pantallas chicas (móvil)
  const [menuAbierto, setMenuAbierto] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen flex bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Fondo oscuro semitransparente cuando el menú móvil está abierto */}
      {menuAbierto && (
        <div
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={() => setMenuAbierto(false)}
        />
      )}

      {/* Sidebar lateral */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 dark:border-slate-800 dark:bg-slate-900 lg:static lg:translate-x-0 ${
          menuAbierto ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo / Marca */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold leading-tight">Aula Virtual</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {alumno.rol === 'admin'
                  ? 'Portal de Administración'
                  : alumno.rol === 'docente'
                    ? 'Portal del Docente'
                    : 'Portal del Alumno'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMenuAbierto(false)}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
            aria-label="Cerrar menú"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navegación */}
        <nav className="flex-1 space-y-1 p-4">
          {alumno.rol === 'admin' ? (
            <Link
              to="/admin"
              onClick={() => setMenuAbierto(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                location.pathname === '/admin'
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Shield className="h-4 w-4" />
              Administración
            </Link>
          ) : alumno.rol === 'docente' ? (
            <Link
              to="/docente"
              onClick={() => setMenuAbierto(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                location.pathname === '/docente'
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              Mis comisiones
            </Link>
          ) : (
            <>
              <Link
                to="/dashboard"
                onClick={() => setMenuAbierto(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                  location.pathname === '/dashboard'
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              <Link
                to="/inscripciones"
                onClick={() => setMenuAbierto(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                  location.pathname === '/inscripciones'
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <BookPlus className="h-4 w-4" />
                Inscripciones
              </Link>
              <Link
                to="/historial"
                onClick={() => setMenuAbierto(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                  location.pathname === '/historial'
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <History className="h-4 w-4" />
                Historial
              </Link>
              <Link
                to="/plan-estudios"
                onClick={() => setMenuAbierto(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                  location.pathname === '/plan-estudios'
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <BookOpen className="h-4 w-4" />
                Plan de estudios
              </Link>
              <Link
                to="/materiales"
                onClick={() => setMenuAbierto(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                  location.pathname === '/materiales'
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <FileText className="h-4 w-4" />
                Materiales
              </Link>
            </>
          )}
          <Link
            to="/me"
            onClick={() => setMenuAbierto(false)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
              location.pathname === '/me'
                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <User className="h-4 w-4" />
            Mi perfil
          </Link>
        </nav>

        {/* Pie de la sidebar con datos breves y botón de salir */}
        <div className="border-t border-slate-200 p-4 dark:border-slate-800">
          <div className="mb-3">
            <p className="truncate text-sm font-medium">
              {alumno.nombre} {alumno.apellido}
            </p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">{alumno.email}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <LogOut className="h-4 w-4" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Columna principal (Barra superior + Contenido) */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuAbierto(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
              aria-label="Abrir menú"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="text-base font-semibold sm:text-lg">Panel del Alumno</h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleModoOscuro}
              className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Cambiar modo claro u oscuro"
            >
              {modoOscuro ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
              <span className="hidden sm:inline">{modoOscuro ? 'Claro' : 'Oscuro'}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
