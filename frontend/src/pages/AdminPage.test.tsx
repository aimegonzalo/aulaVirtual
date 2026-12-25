import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as academicoService from '../services/academicoService';
import * as adminService from '../services/adminService';
import { AdminPage } from './AdminPage';

describe('AdminPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('permite cambiar el rol de un usuario y crear una materia en la pestaña Carreras y Materias', async () => {
    const user = userEvent.setup();
    const usuarioInicial: adminService.UsuarioAdmin = {
      id: 'u-1',
      nombre: 'Lucía',
      apellido: 'Fernández',
      email: 'lucia@uni.edu',
      dni: '40123456',
      rol: 'alumno',
      activo: true,
      perfilCompleto: true,
      carreras: [],
    };

    vi.spyOn(adminService, 'getUsuariosAdmin').mockResolvedValue([usuarioInicial]);
    vi.spyOn(academicoService, 'getCarreras').mockResolvedValue([]);
    vi.spyOn(adminService, 'getMaterias').mockResolvedValue([]);
    vi.spyOn(academicoService, 'getComisiones').mockResolvedValue([]);

    const actualizarSpy = vi
      .spyOn(adminService, 'actualizarUsuarioAdmin')
      .mockResolvedValue({ ...usuarioInicial, rol: 'docente' });
    const crearMatSpy = vi
      .spyOn(adminService, 'crearMateria')
      .mockResolvedValue({ id: 'm-1', nombre: 'Redes', cargaHoraria: 64 });

    render(<AdminPage />);

    expect(await screen.findByText('Lucía Fernández')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Rol de lucia@uni.edu'), 'docente');
    await waitFor(() => {
      expect(actualizarSpy).toHaveBeenCalledWith('u-1', { rol: 'docente' });
    });
    expect(await screen.findByText('Rol de lucia@uni.edu actualizado.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Carreras y Materias' }));
    await user.type(screen.getByPlaceholderText('Nombre de la materia'), 'Redes');
    await user.click(screen.getByRole('button', { name: 'Crear materia' }));

    await waitFor(() => {
      expect(crearMatSpy).toHaveBeenCalledWith({ nombre: 'Redes', cargaHoraria: 64 });
    });
    expect(await screen.findByText('Materia creada.')).toBeInTheDocument();
  });
});
