import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEMO_CREDENTIALS, MOCK_ALUMNO } from '../data/mockAlumno';
import { LoginPage } from './LoginPage';

function renderLoginPage(onLoginSuccess = vi.fn()) {
  return render(
    <MemoryRouter>
      <LoginPage onLoginSuccess={onLoginSuccess} />
    </MemoryRouter>
  );
}

describe('LoginPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra error si se envía el formulario con campos vacíos', async () => {
    const user = userEvent.setup();
    const onLoginSuccess = vi.fn();

    renderLoginPage(onLoginSuccess);

    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    expect(screen.getByText('Por favor completá tu email y contraseña.')).toBeInTheDocument();
    expect(onLoginSuccess).not.toHaveBeenCalled();
  });

  it('completa los campos al hacer clic en "Completar automático"', async () => {
    const user = userEvent.setup();
    renderLoginPage();

    await user.click(screen.getByRole('button', { name: 'Completar automático' }));

    expect(screen.getByLabelText('Email institucional')).toHaveValue(DEMO_CREDENTIALS.email);
    expect(screen.getByLabelText('Contraseña')).toHaveValue(DEMO_CREDENTIALS.password);
  });

  it('alterna la visibilidad de la contraseña', async () => {
    const user = userEvent.setup();
    renderLoginPage();

    const passwordInput = screen.getByLabelText('Contraseña');
    expect(passwordInput).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: 'Mostrar u ocultar contraseña' }));
    expect(passwordInput).toHaveAttribute('type', 'text');
  });

  it('llama a onLoginSuccess cuando las credenciales son válidas', async () => {
    const user = userEvent.setup();
    const onLoginSuccess = vi.fn();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ token: 'token-demo', usuario: MOCK_ALUMNO }),
    } as Response);

    renderLoginPage(onLoginSuccess);

    await user.click(screen.getByRole('button', { name: 'Completar automático' }));
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    await waitFor(() => {
      expect(onLoginSuccess).toHaveBeenCalledWith(MOCK_ALUMNO);
    });
  });

  it('muestra el error cuando las credenciales son incorrectas', async () => {
    const user = userEvent.setup();
    const onLoginSuccess = vi.fn();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ error: 'Email o contraseña incorrectos.' }),
    } as Response);

    renderLoginPage(onLoginSuccess);

    await user.type(screen.getByLabelText('Email institucional'), 'mal@universidad.edu.ar');
    await user.type(screen.getByLabelText('Contraseña'), 'clave-erronea');
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    expect(await screen.findByText('Email o contraseña incorrectos.')).toBeInTheDocument();
    expect(onLoginSuccess).not.toHaveBeenCalled();
  });
});
