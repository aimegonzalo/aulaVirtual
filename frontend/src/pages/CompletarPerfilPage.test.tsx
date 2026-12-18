import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MOCK_ALUMNO } from '../data/mockAlumno';
import * as authService from '../services/authService';
import { CompletarPerfilPage } from './CompletarPerfilPage';

describe('CompletarPerfilPage', () => {
  const alumnoIncompleto = {
    ...MOCK_ALUMNO,
    nombre: '',
    apellido: '',
    dni: '',
    perfilCompleto: false,
  };

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra error si faltan nombre, apellido o DNI al enviar', () => {
    const onProfileCompleted = vi.fn();
    const { container } = render(
      <CompletarPerfilPage
        alumno={alumnoIncompleto}
        onProfileCompleted={onProfileCompleted}
        onLogout={vi.fn()}
      />
    );

    const form = container.querySelector('form')!;
    fireEvent.submit(form);

    expect(
      screen.getByText('Por favor completá tu nombre, apellido y DNI para continuar.')
    ).toBeInTheDocument();
    expect(onProfileCompleted).not.toHaveBeenCalled();
  });

  it('envía datos normalizados y llama a onProfileCompleted al guardar', async () => {
    const user = userEvent.setup();
    const onProfileCompleted = vi.fn();
    const spy = vi.spyOn(authService, 'completarPerfil').mockResolvedValue(MOCK_ALUMNO);

    render(
      <CompletarPerfilPage
        alumno={alumnoIncompleto}
        onProfileCompleted={onProfileCompleted}
        onLogout={vi.fn()}
      />
    );

    await user.type(screen.getByLabelText('Nombre *'), '  Lucía  ');
    await user.type(screen.getByLabelText('Apellido *'), '  Fernández ');
    await user.type(screen.getByLabelText('DNI *'), ' 40123456 ');
    await user.click(screen.getByRole('button', { name: 'Guardar y continuar' }));

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith({
        nombre: 'Lucía',
        apellido: 'Fernández',
        dni: '40123456',
      });
      expect(onProfileCompleted).toHaveBeenCalledWith(MOCK_ALUMNO);
    });
  });

  it('muestra error si falla completarPerfil y permite cerrar sesión', async () => {
    const user = userEvent.setup();
    const onLogout = vi.fn();
    vi.spyOn(authService, 'completarPerfil').mockRejectedValue(new Error('Error al guardar'));

    render(
      <CompletarPerfilPage
        alumno={MOCK_ALUMNO}
        onProfileCompleted={vi.fn()}
        onLogout={onLogout}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Guardar y continuar' }));
    expect(await screen.findByText('Error al guardar')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    expect(onLogout).toHaveBeenCalledTimes(1);
  });
});
