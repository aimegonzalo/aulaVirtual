import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';
import { MOCK_ALUMNO } from './data/mockAlumno';

const STORAGE_KEY = 'aula_virtual_alumno';

describe('App routing y sesión', () => {
  it('redirige a /login cuando no hay sesión y se intenta entrar a /dashboard', () => {
    window.history.pushState({}, '', '/dashboard');
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Aula Virtual' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeInTheDocument();
  });

  it('redirige a /login cuando se ingresa a una ruta inexistente sin sesión', () => {
    window.history.pushState({}, '', '/ruta-inexistente');
    render(<App />);

    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeInTheDocument();
  });

  it('redirige a /dashboard cuando hay sesión activa y se entra a /login', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_ALUMNO));
    window.history.pushState({}, '', '/login');
    render(<App />);

    expect(
      screen.getByRole('heading', { name: `${MOCK_ALUMNO.nombre} ${MOCK_ALUMNO.apellido}` })
    ).toBeInTheDocument();
  });

  it('cierra sesión desde el Dashboard, limpia localStorage y vuelve a /login', async () => {
    const user = userEvent.setup();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_ALUMNO));
    window.history.pushState({}, '', '/dashboard');
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Cerrar sesión' }));

    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeInTheDocument();
  });
});
