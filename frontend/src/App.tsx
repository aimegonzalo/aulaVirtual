import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { getCurrentSession, logout } from './services/authService';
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

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            alumnoLogueado ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <LoginPage onLoginSuccess={setAlumnoLogueado} />
            )
          }
        />

        <Route
          path="/dashboard"
          element={
            alumnoLogueado ? (
              <Layout
                alumno={alumnoLogueado}
                modoOscuro={modoOscuro}
                onToggleModoOscuro={handleToggleModoOscuro}
                onLogout={handleLogout}
              >
                <DashboardPage alumno={alumnoLogueado} />
              </Layout>
            ) : (
              <Navigate to="/login" replace />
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
