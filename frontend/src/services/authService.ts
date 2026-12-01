import { DEMO_CREDENTIALS, MOCK_ALUMNO } from '../data/mockAlumno';
import type { Alumno } from '../types/domain';

const STORAGE_KEY = 'aula_virtual_alumno';

/**
 * Simula el inicio de sesión contra el backend.
 * Cuando agregues un servidor real, solo cambiás el cuerpo de esta función por un `fetch(...)`.
 *
 * `Promise<Alumno>` significa que esta función es asíncrona y, cuando termina bien, devuelve un `Alumno`.
 */
export async function login(email: string, password: string): Promise<Alumno> {
  const emailNormalizado = email.trim().toLowerCase();

  // Simulamos una pequeña demora de red (300 ms) para ver el estado de carga en el botón
  await new Promise((resolve) => setTimeout(resolve, 300));

  if (
    emailNormalizado !== DEMO_CREDENTIALS.email.toLowerCase() ||
    password !== DEMO_CREDENTIALS.password
  ) {
    throw new Error('Email o contraseña incorrectos.');
  }

  // Guardamos el alumno en localStorage para que no se pierda la sesión al recargar la página
  localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_ALUMNO));
  return MOCK_ALUMNO;
}

/**
 * Cierra la sesión actual borrando los datos guardados en el navegador.
 * `void` significa que la función no devuelve ningún valor.
 */
export function logout(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Lee si ya existe una sesión guardada en el navegador.
 * Devuelve un `Alumno` si hay sesión, o `null` si no hay nadie logueado.
 */
export function getCurrentSession(): Alumno | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as Alumno;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}
