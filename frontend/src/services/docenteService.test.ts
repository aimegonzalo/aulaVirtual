import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  calificarInscripcion,
  getComisionesDocente,
  getInscripcionesComision,
} from './docenteService';

const TOKEN_KEY = 'aula_virtual_token';

describe('docenteService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('lanza error si no hay sesión activa', async () => {
    await expect(getComisionesDocente()).rejects.toThrow('No hay sesión activa.');
  });

  it('consulta comisiones, inscripciones y envía PATCH al calificar', async () => {
    localStorage.setItem(TOKEN_KEY, 'jwt-docente');
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [{ id: 'com-1', codigo: 'PROG-1A' }],
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [{ id: 'ins-1', estado: 'ACTIVA' }],
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 'ins-1', notaFinal: 9, estado: 'APROBADA' }),
      } as Response);

    const comisiones = await getComisionesDocente();
    expect(comisiones).toHaveLength(1);

    const inscripciones = await getInscripcionesComision('com-1');
    expect(inscripciones).toHaveLength(1);

    const calificada = await calificarInscripcion('ins-1', {
      notaFinal: 9,
      estado: 'APROBADA',
    });
    expect(calificada.estado).toBe('APROBADA');
    expect(fetchSpy).toHaveBeenLastCalledWith(
      'http://localhost:3000/api/docente/inscripciones/ins-1/calificar',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ notaFinal: 9, estado: 'APROBADA' }),
      })
    );
  });
});
