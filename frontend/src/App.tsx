import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AdminPage } from './pages/AdminPage';
import { CompletarPerfilPage } from './pages/CompletarPerfilPage';
import { DashboardPage } from './pages/DashboardPage';
import { DocenteComisionesPage } from './pages/DocenteComisionesPage';
import { HistorialPage } from './pages/HistorialPage';
import { InscripcionesPage } from './pages/InscripcionesPage';
import { LoginPage } from './pages/LoginPage';
import { MaterialesPage } from './pages/MaterialesPage';
import { PerfilPage } from './pages/PerfilPage';
import { PlanEstudiosPage } from './pages/PlanEstudiosPage';
import { RegisterPage } from './pages/RegisterPage';
import { getAuthToken, getCurrentSession, getTokenExpirationMs, logout } from './services/authService';
import type { Alumno } from './types/domain';

const THEME_STORAGE_KEY = 'aula_virtual_dark';

/** Aplica o quita la clase .dark en el <html> para que Tailwind cambie los colores */
function aplicarTemaEnHtml(oscuro: boolean): void {
  if (oscuro) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

function necesitaCompletarPerfil(alumno: Alumno): boolean {
  return (
    alumno.perfilCompleto === false ||
    !alumno.nombre?.trim() ||
    !alumno.apellido?.trim() ||
    !alumno.dni?.trim()
  );
}

function rutaInicial(alumno: Alumno): string {
  if (necesitaCompletarPerfil(alumno)) return '/completar-perfil';
  if (alumno.rol === 'admin') return '/admin';
  return alumno.rol === 'docente' ? '/docente' : '/dashboard';
}

function App() {
  // Estado 1: Alumno que inició sesión (null si no hay nadie logueado)
  const [alumnoLogueado, setAlumnoLogueado] = useState<Alumno | null>(() => getCurrentSession());

  // Estado 2: Modo claro / oscuro guardado en localStorage
  const [modoOscuro, setModoOscuro] = useState<boolean>(() => {
    const guardado = localStorage.getItem(THEME_STORAGE_KEY) === 'true';
    aplicarTemaEnHtml(guardado);
    return guardado;
  });

  function handleToggleModoOscuro() {
    const nuevoValor = !modoOscuro;
    setModoOscuro(nuevoValor);
    localStorage.setItem(THEME_STORAGE_KEY, String(nuevoValor));
    aplicarTemaEnHtml(nuevoValor);
  }

  function handleLogout() {
    logout();
    setAlumnoLogueado(null);
  }

  // Si hay sesión activa, programa el cierre automático cuando expire el token (2h)
  useEffect(() => {
    if (!alumnoLogueado) return;

    const token = getAuthToken();
    if (!token) return;

    const expMs = getTokenExpirationMs(token);
    if (expMs === null) return;

    const msRestantes = expMs - Date.now();
    if (msRestantes <= 0) {
      handleLogout();
      return;
    }

    const timer = setTimeout(handleLogout, msRestantes);
    return () => clearTimeout(timer);
  }, [alumnoLogueado]);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            alumnoLogueado ? (
              <Navigate to={rutaInicial(alumnoLogueado)} replace />
            ) : (
              <LoginPage onLoginSuccess={setAlumnoLogueado} />
            )
          }
        />

        <Route
          path="/register"
          element={
            alumnoLogueado ? (
              <Navigate to={rutaInicial(alumnoLogueado)} replace />
            ) : (
              <RegisterPage onRegisterSuccess={setAlumnoLogueado} />
            )
          }
        />

        <Route
          path="/completar-perfil"
          element={
            !alumnoLogueado ? (
              <Navigate to="/login" replace />
            ) : !necesitaCompletarPerfil(alumnoLogueado) ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <CompletarPerfilPage
                alumno={alumnoLogueado}
                onProfileCompleted={setAlumnoLogueado}
                onLogout={handleLogout}
              />
            )
          }
        />

        <Route
          path="/dashboard"
          element={
            !alumnoLogueado ? (
              <Navigate to="/login" replace />
            ) : necesitaCompletarPerfil(alumnoLogueado) ? (
              <Navigate to="/completar-perfil" replace />
            ) : (
              <Layout
                alumno={alumnoLogueado}
                modoOscuro={modoOscuro}
                onToggleModoOscuro={handleToggleModoOscuro}
                onLogout={handleLogout}
              >
                <DashboardPage alumno={alumnoLogueado} />
              </Layout>
            )
          }
        />

        <Route
          path="/inscripciones"
          element={
            !alumnoLogueado ? (
              <Navigate to="/login" replace />
            ) : necesitaCompletarPerfil(alumnoLogueado) ? (
              <Navigate to="/completar-perfil" replace />
            ) : (
              <Layout
                alumno={alumnoLogueado}
                modoOscuro={modoOscuro}
                onToggleModoOscuro={handleToggleModoOscuro}
                onLogout={handleLogout}
              >
                <InscripcionesPage />
              </Layout>
            )
          }
        />

        <Route
          path="/historial"
          element={
            !alumnoLogueado ? (
              <Navigate to="/login" replace />
            ) : necesitaCompletarPerfil(alumnoLogueado) ? (
              <Navigate to="/completar-perfil" replace />
            ) : (
              <Layout
                alumno={alumnoLogueado}
                modoOscuro={modoOscuro}
                onToggleModoOscuro={handleToggleModoOscuro}
                onLogout={handleLogout}
              >
                <HistorialPage />
              </Layout>
            )
          }
        />

        <Route
          path="/plan-estudios"
          element={
            !alumnoLogueado ? (
              <Navigate to="/login" replace />
            ) : necesitaCompletarPerfil(alumnoLogueado) ? (
              <Navigate to="/completar-perfil" replace />
            ) : (
              <Layout
                alumno={alumnoLogueado}
                modoOscuro={modoOscuro}
                onToggleModoOscuro={handleToggleModoOscuro}
                onLogout={handleLogout}
              >
                <PlanEstudiosPage />
              </Layout>
            )
          }
        />

        <Route
          path="/materiales"
          element={
            !alumnoLogueado ? (
              <Navigate to="/login" replace />
            ) : necesitaCompletarPerfil(alumnoLogueado) ? (
              <Navigate to="/completar-perfil" replace />
            ) : (
              <Layout
                alumno={alumnoLogueado}
                modoOscuro={modoOscuro}
                onToggleModoOscuro={handleToggleModoOscuro}
                onLogout={handleLogout}
              >
                <MaterialesPage />
              </Layout>
            )
          }
        />

        <Route
          path="/me"
          element={
            !alumnoLogueado ? (
              <Navigate to="/login" replace />
            ) : necesitaCompletarPerfil(alumnoLogueado) ? (
              <Navigate to="/completar-perfil" replace />
            ) : (
              <Layout
                alumno={alumnoLogueado}
                modoOscuro={modoOscuro}
                onToggleModoOscuro={handleToggleModoOscuro}
                onLogout={handleLogout}
              >
                <PerfilPage alumno={alumnoLogueado} onProfileUpdated={setAlumnoLogueado} />
              </Layout>
            )
          }
        />

        <Route
          path="/docente"
          element={
            !alumnoLogueado ? (
              <Navigate to="/login" replace />
            ) : necesitaCompletarPerfil(alumnoLogueado) ? (
              <Navigate to="/completar-perfil" replace />
            ) : (
              <Layout
                alumno={alumnoLogueado}
                modoOscuro={modoOscuro}
                onToggleModoOscuro={handleToggleModoOscuro}
                onLogout={handleLogout}
              >
                <DocenteComisionesPage />
              </Layout>
            )
          }
        />

        <Route
          path="/admin"
          element={
            !alumnoLogueado ? (
              <Navigate to="/login" replace />
            ) : necesitaCompletarPerfil(alumnoLogueado) ? (
              <Navigate to="/completar-perfil" replace />
            ) : (
              <Layout
                alumno={alumnoLogueado}
                modoOscuro={modoOscuro}
                onToggleModoOscuro={handleToggleModoOscuro}
                onLogout={handleLogout}
              >
                <AdminPage />
              </Layout>
            )
          }
        />

        {/* Cualquier otra ruta redirige según si hay sesión o no */}
        <Route
          path="*"
          element={<Navigate to={alumnoLogueado ? '/dashboard' : '/login'} replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
