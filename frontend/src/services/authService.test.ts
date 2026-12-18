import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEMO_CREDENTIALS, MOCK_ALUMNO } from '../data/mockAlumno';
import { getAuthToken, getCurrentSession, login, logout } from './authService';

const STORAGE_KEY = 'aula_virtual_alumno';
const TOKEN_KEY = 'aula_virtual_token';

function crearRespuestaJson(ok: boolean, status: number, body: unknown): Response {
  return {
    ok,
    status,
    json: async () => body,
  } as Response;
}

describe('authService', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('inicia sesión con credenciales válidas, normaliza el email y guarda en localStorage', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(crearRespuestaJson(true, 200, { token: 'token-demo', usuario: MOCK_ALUMNO }));

    const alumno = await login(
      `  ${DEMO_CREDENTIALS.email.toUpperCase()}  `,
      DEMO_CREDENTIALS.password
    );

    expect(fetchSpy).toHaveBeenCalledWith(
      'http://localhost:3000/api/auth/login',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          email: DEMO_CREDENTIALS.email.toLowerCase(),
          password: DEMO_CREDENTIALS.password,
        }),
      })
    );
    expect(alumno).toEqual(MOCK_ALUMNO);
    expect(getAuthToken()).toBe('token-demo');
    const guardado = localStorage.getItem(STORAGE_KEY);
    expect(guardado).not.toBeNull();
    expect(JSON.parse(guardado!)).toEqual(MOCK_ALUMNO);
  });

  it('rechaza con error cuando las credenciales son incorrectas y no guarda sesión', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      crearRespuestaJson(false, 401, { error: 'Email o contraseña incorrectos.' })
    );

    await expect(login('otro@universidad.edu.ar', '123456')).rejects.toThrow(
      'Email o contraseña incorrectos.'
    );
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(getAuthToken()).toBeNull();
  });

  it('cierra sesión eliminando el alumno y el token de localStorage', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      crearRespuestaJson(true, 200, { token: 'token-demo', usuario: MOCK_ALUMNO })
    );

    await login(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password);
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull();

    logout();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(getAuthToken()).toBeNull();
    expect(getCurrentSession()).toBeNull();
  });

  it('devuelve null en getCurrentSession si no hay sesión guardada', () => {
    expect(getCurrentSession()).toBeNull();
  });

  it('devuelve el alumno guardado cuando existe un JSON válido en localStorage', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_ALUMNO));
    expect(getCurrentSession()).toEqual(MOCK_ALUMNO);
  });

  it('limpia localStorage y devuelve null si el JSON guardado está corrupto', () => {
    localStorage.setItem(STORAGE_KEY, '{json_invalido');
    expect(getCurrentSession()).toBeNull();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('limpia localStorage y devuelve null si el token JWT expiró', () => {
    const expPasado = Math.floor(Date.now() / 1000) - 60;
    const payload = btoa(JSON.stringify({ exp: expPasado }));
    localStorage.setItem(TOKEN_KEY, `header.${payload}.firma`);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_ALUMNO));

    expect(getCurrentSession()).toBeNull();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
