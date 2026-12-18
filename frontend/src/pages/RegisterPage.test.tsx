import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MOCK_ALUMNO } from '../data/mockAlumno';
import * as authService from '../services/authService';
import { RegisterPage } from './RegisterPage';

describe('RegisterPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra error si se envía el formulario con campos vacíos', async () => {
    const user = userEvent.setup();
    const onRegisterSuccess = vi.fn();

    render(
      <MemoryRouter>
        <RegisterPage onRegisterSuccess={onRegisterSuccess} />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: 'Registrarse' }));

    expect(screen.getByText('Por favor completá tu email y contraseña.')).toBeInTheDocument();
    expect(onRegisterSuccess).not.toHaveBeenCalled();
  });

  it('alterna la visibilidad de la contraseña', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <RegisterPage onRegisterSuccess={vi.fn()} />
      </MemoryRouter>
    );

    const passwordInput = screen.getByLabelText('Contraseña');
    expect(passwordInput).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: 'Ver contraseña' }));
    expect(passwordInput).toHaveAttribute('type', 'text');
  });

  it('llama a onRegisterSuccess cuando el registro es exitoso', async () => {
    const user = userEvent.setup();
    const onRegisterSuccess = vi.fn();
    vi.spyOn(authService, 'register').mockResolvedValue(MOCK_ALUMNO);

    render(
      <MemoryRouter>
        <RegisterPage onRegisterSuccess={onRegisterSuccess} />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText('Email institucional'), 'lucia@universidad.edu.ar');
    await user.type(screen.getByLabelText('Contraseña'), 'clave123');
    await user.click(screen.getByRole('button', { name: 'Registrarse' }));

    await waitFor(() => {
      expect(onRegisterSuccess).toHaveBeenCalledWith(MOCK_ALUMNO);
    });
  });

  it('muestra el mensaje de error si register falla', async () => {
    const user = userEvent.setup();
    vi.spyOn(authService, 'register').mockRejectedValue(
      new Error('Ya existe un registro con ese valor')
    );

    render(
      <MemoryRouter>
        <RegisterPage onRegisterSuccess={vi.fn()} />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText('Email institucional'), 'lucia@universidad.edu.ar');
    await user.type(screen.getByLabelText('Contraseña'), 'clave123');
    await user.click(screen.getByRole('button', { name: 'Registrarse' }));

    expect(await screen.findByText('Ya existe un registro con ese valor')).toBeInTheDocument();
  });
});
