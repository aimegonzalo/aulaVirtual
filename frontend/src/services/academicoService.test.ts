import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  asignarMiCarrera,
  darseDeBaja,
  getCarreras,
  getComisiones,
  inscribirse,
} from './academicoService';

const TOKEN_KEY = 'aula_virtual_token';

describe('academicoService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('lanza error si no hay token en localStorage', async () => {
    await expect(getComisiones()).rejects.toThrow('No hay sesión activa.');
  });

  it('envía Authorization Bearer token y devuelve datos en getComisiones', async () => {
    localStorage.setItem(TOKEN_KEY, 'jwt-demo');
    const mockLista = [{ id: 'com-1', codigo: 'PROG-1A' }];
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => mockLista,
    } as Response);

    const resultado = await getComisiones();

    expect(resultado).toEqual(mockLista);
    expect(fetchSpy).toHaveBeenCalledWith(
      'http://localhost:3000/api/comisiones',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer jwt-demo',
          'Content-Type': 'application/json',
        }),
      })
    );
  });

  it('normaliza _id a id en getCarreras', async () => {
    localStorage.setItem(TOKEN_KEY, 'jwt-demo');
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => [
        {
          _id: 'car-1',
          nombre: 'Analista de Sistemas',
          materias: [{ _id: 'mat-1', nombre: 'Programación', cargaHoraria: 6 }],
        },
      ],
    } as Response);

    const carreras = await getCarreras();

    expect(carreras).toEqual([
      {
        id: 'car-1',
        nombre: 'Analista de Sistemas',
        materias: [{ id: 'mat-1', nombre: 'Programación', cargaHoraria: 6 }],
      },
    ]);
  });

  it('realiza POST en inscribirse, PATCH en darseDeBaja y POST en asignarMiCarrera', async () => {
    localStorage.setItem(TOKEN_KEY, 'jwt-demo');
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ id: 'ins-1', estado: 'ACTIVA' }),
    } as Response);

    await inscribirse('com-1');
    expect(fetchSpy).toHaveBeenLastCalledWith(
      'http://localhost:3000/api/inscripciones',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ comisionId: 'com-1' }),
      })
    );

    await darseDeBaja('ins-1');
    expect(fetchSpy).toHaveBeenLastCalledWith(
      'http://localhost:3000/api/inscripciones/ins-1/baja',
      expect.objectContaining({ method: 'PATCH' })
    );

    await asignarMiCarrera('car-1');
    expect(fetchSpy).toHaveBeenLastCalledWith(
      'http://localhost:3000/api/usuarios/me/carreras',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ carreraId: 'car-1' }),
      })
    );
  });

  it('propaga el mensaje de error del servidor cuando response.ok es false', async () => {
    localStorage.setItem(TOKEN_KEY, 'jwt-demo');
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      json: async () => ({ error: 'La comisión no tiene cupo disponible' }),
    } as Response);

    await expect(inscribirse('com-1')).rejects.toThrow('La comisión no tiene cupo disponible');
  });
});
