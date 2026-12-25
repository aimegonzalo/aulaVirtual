import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { crearMaterial, eliminarMaterial, getMaterialesComision } from './materialesService';

const TOKEN_KEY = 'aula_virtual_token';

describe('materialesService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('lanza error si no hay token en localStorage', async () => {
    await expect(getMaterialesComision('com-1')).rejects.toThrow('No hay sesión activa.');
  });

  it('obtiene, crea y elimina materiales (incluyendo 204 sin body)', async () => {
    localStorage.setItem(TOKEN_KEY, 'jwt-demo');
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [{ id: 'mat-1', titulo: 'Apunte' }],
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({ id: 'mat-2', titulo: 'Video' }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 204,
      } as Response);

    const lista = await getMaterialesComision('com-1');
    expect(lista).toHaveLength(1);

    const creado = await crearMaterial('com-1', {
      titulo: 'Video',
      descripcion: 'Intro',
      urlRecurso: 'https://ejemplo.com/v',
      tipo: 'VIDEO',
    });
    expect(creado.id).toBe('mat-2');

    await eliminarMaterial('mat-2');
    expect(fetchSpy).toHaveBeenLastCalledWith(
      'http://localhost:3000/api/materiales/mat-2',
      expect.objectContaining({ method: 'DELETE' })
    );
  });

  it('propaga el error del servidor cuando response.ok es false', async () => {
    localStorage.setItem(TOKEN_KEY, 'jwt-demo');
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 403,
      json: async () => ({ error: 'No tenés acceso a esta comisión' }),
    } as Response);

    await expect(getMaterialesComision('com-1')).rejects.toThrow(
      'No tenés acceso a esta comisión'
    );
  });
});
