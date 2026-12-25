import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  actualizarUsuarioAdmin,
  crearMateria,
  getMaterias,
  getUsuariosAdmin,
} from './adminService';

const TOKEN_KEY = 'aula_virtual_token';

describe('adminService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('lanza error si no hay sesión activa', async () => {
    await expect(getUsuariosAdmin()).rejects.toThrow('No hay sesión activa.');
  });

  it('normaliza _id a id en getMaterias y crearMateria', async () => {
    localStorage.setItem(TOKEN_KEY, 'jwt-admin');
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [{ _id: 'm1', nombre: 'Álgebra', cargaHoraria: 4 }],
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ _id: 'm2', nombre: 'Redes', cargaHoraria: 6 }),
      } as Response);

    const materias = await getMaterias();
    expect(materias).toEqual([{ id: 'm1', nombre: 'Álgebra', cargaHoraria: 4 }]);

    const nueva = await crearMateria({ nombre: 'Redes', cargaHoraria: 6 });
    expect(nueva).toEqual({ id: 'm2', nombre: 'Redes', cargaHoraria: 6 });
  });

  it('envía PATCH en actualizarUsuarioAdmin y propaga errores del servidor', async () => {
    localStorage.setItem(TOKEN_KEY, 'jwt-admin');
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 'u1', rol: 'docente' }),
      } as Response)
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Rol inválido' }),
      } as Response);

    const actualizado = await actualizarUsuarioAdmin('u1', { rol: 'docente' });
    expect(actualizado.rol).toBe('docente');
    expect(fetchSpy).toHaveBeenCalledWith(
      'http://localhost:3000/api/admin/usuarios/u1',
      expect.objectContaining({ method: 'PATCH' })
    );

    await expect(actualizarUsuarioAdmin('u1', { rol: 'docente' })).rejects.toThrow('Rol inválido');
  });
});
