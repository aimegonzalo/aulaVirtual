import { describe, expect, it } from 'vitest';
import { DEMO_CREDENTIALS, MOCK_ALUMNO } from '../data/mockAlumno';
import { getCurrentSession, login, logout } from './authService';

const STORAGE_KEY = 'aula_virtual_alumno';

describe('authService', () => {
  it('inicia sesión con credenciales válidas, normaliza el email y guarda en localStorage', async () => {
    const alumno = await login(
      `  ${DEMO_CREDENTIALS.email.toUpperCase()}  `,
      DEMO_CREDENTIALS.password
    );

    expect(alumno).toEqual(MOCK_ALUMNO);
    const guardado = localStorage.getItem(STORAGE_KEY);
    expect(guardado).not.toBeNull();
    expect(JSON.parse(guardado!)).toEqual(MOCK_ALUMNO);
  });

  it('rechaza con error cuando las credenciales son incorrectas y no guarda sesión', async () => {
    await expect(login('otro@universidad.edu.ar', '123456')).rejects.toThrow(
      'Email o contraseña incorrectos.'
    );
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('cierra sesión eliminando el alumno de localStorage', async () => {
    await login(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password);
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull();

    logout();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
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
});
