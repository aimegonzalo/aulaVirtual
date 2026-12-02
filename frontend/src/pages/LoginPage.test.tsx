import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DEMO_CREDENTIALS, MOCK_ALUMNO } from '../data/mockAlumno';
import { LoginPage } from './LoginPage';

describe('LoginPage', () => {
  it('muestra error si se envía el formulario con campos vacíos', async () => {
    const user = userEvent.setup();
    const onLoginSuccess = vi.fn();

    render(<LoginPage onLoginSuccess={onLoginSuccess} />);

    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    expect(screen.getByText('Por favor completá tu email y contraseña.')).toBeInTheDocument();
    expect(onLoginSuccess).not.toHaveBeenCalled();
  });

  it('completa los campos al hacer clic en "Completar automático"', async () => {
    const user = userEvent.setup();
    render(<LoginPage onLoginSuccess={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Completar automático' }));

    expect(screen.getByLabelText('Email institucional')).toHaveValue(DEMO_CREDENTIALS.email);
    expect(screen.getByLabelText('Contraseña')).toHaveValue(DEMO_CREDENTIALS.password);
  });

  it('alterna la visibilidad de la contraseña', async () => {
    const user = userEvent.setup();
    render(<LoginPage onLoginSuccess={vi.fn()} />);

    const passwordInput = screen.getByLabelText('Contraseña');
    expect(passwordInput).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: 'Mostrar u ocultar contraseña' }));
    expect(passwordInput).toHaveAttribute('type', 'text');
  });

  it('llama a onLoginSuccess cuando las credenciales son válidas', async () => {
    const user = userEvent.setup();
    const onLoginSuccess = vi.fn();
    render(<LoginPage onLoginSuccess={onLoginSuccess} />);

    await user.click(screen.getByRole('button', { name: 'Completar automático' }));
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    await waitFor(() => {
      expect(onLoginSuccess).toHaveBeenCalledWith(MOCK_ALUMNO);
    });
  });

  it('muestra el error cuando las credenciales son incorrectas', async () => {
    const user = userEvent.setup();
    const onLoginSuccess = vi.fn();
    render(<LoginPage onLoginSuccess={onLoginSuccess} />);

    await user.type(screen.getByLabelText('Email institucional'), 'mal@universidad.edu.ar');
    await user.type(screen.getByLabelText('Contraseña'), 'clave-erronea');
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    expect(await screen.findByText('Email o contraseña incorrectos.')).toBeInTheDocument();
    expect(onLoginSuccess).not.toHaveBeenCalled();
  });
});
