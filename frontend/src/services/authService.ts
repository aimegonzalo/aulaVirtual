import type { Alumno } from '../types/domain';

const STORAGE_KEY = 'aula_virtual_alumno';
const TOKEN_KEY = 'aula_virtual_token';
const API_URL = 'http://localhost:3000/api';

interface LoginResponse {
  token: string;
  usuario: Alumno;
}

/**
 * Inicia sesión contra el backend real y guarda el token JWT + usuario en localStorage.
 */
export async function login(email: string, password: string): Promise<Alumno> {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
  });

  const data = (await response.json()) as LoginResponse | { error?: string };

  if (!response.ok) {
    const mensaje = 'error' in data && data.error ? data.error : 'Email o contraseña incorrectos.';
    throw new Error(mensaje);
  }

  const { token, usuario } = data as LoginResponse;
  const alumnoNormalizado: Alumno = {
    ...usuario,
    dni: usuario.dni ?? '',
    carreras: usuario.carreras ?? [],
    inscripciones: usuario.inscripciones ?? [],
  };
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(alumnoNormalizado));
  return alumnoNormalizado;
}

/**
 * Registra un nuevo alumno en el backend y guarda el token JWT + usuario en localStorage.
 */
export async function register(email: string, password: string): Promise<Alumno> {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
  });

  const data = (await response.json()) as LoginResponse | { error?: string };

  if (!response.ok) {
    const mensaje = 'error' in data && data.error ? data.error : 'No se pudo completar el registro.';
    throw new Error(mensaje);
  }

  const { token, usuario } = data as LoginResponse;
  const alumnoNormalizado: Alumno = {
    ...usuario,
    dni: usuario.dni ?? '',
    carreras: usuario.carreras ?? [],
    inscripciones: usuario.inscripciones ?? [],
  };
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(alumnoNormalizado));
  return alumnoNormalizado;
}

/**
 * Obtiene los datos del dashboard del usuario autenticado desde el backend.
 */
export async function getDashboard(): Promise<Alumno> {
  const token = getAuthToken();
  if (!token) {
    throw new Error('No hay sesión activa.');
  }

  const response = await fetch(`${API_URL}/dashboard`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = (await response.json()) as Alumno | { error?: string };

  if (!response.ok) {
    if (response.status === 401) {
      logout();
    }
    const mensaje = 'error' in data && data.error ? data.error : 'No se pudo cargar el dashboard.';
    throw new Error(mensaje);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  return data as Alumno;
}

/**
 * Envía los datos personales obligatorios del alumno (`nombre`, `apellido`, `dni`) al backend.
 */
export async function completarPerfil(datos: {
  nombre: string;
  apellido: string;
  dni: string;
}): Promise<Alumno> {
  const token = getAuthToken();
  if (!token) {
    throw new Error('No hay sesión activa.');
  }

  const response = await fetch(`${API_URL}/usuarios/me`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(datos),
  });

  const data = (await response.json()) as Alumno | { error?: string };

  if (!response.ok) {
    if (response.status === 401) {
      logout();
    }
    const mensaje =
      'error' in data && data.error ? data.error : 'No se pudieron guardar tus datos.';
    throw new Error(mensaje);
  }

  const actual = getCurrentSession();
  const actualizado: Alumno = {
    ...(actual ?? {}),
    ...(data as Alumno),
    carreras: (data as Alumno).carreras ?? actual?.carreras ?? [],
    inscripciones: (data as Alumno).inscripciones ?? actual?.inscripciones ?? [],
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(actualizado));
  return actualizado;
}

/**
 * Obtiene los datos actuales del usuario autenticado desde `GET /api/usuarios/me`.
 */
export async function getMe(): Promise<Alumno> {
  const token = getAuthToken();
  if (!token) {
    throw new Error('No hay sesión activa.');
  }

  const response = await fetch(`${API_URL}/usuarios/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = (await response.json()) as Alumno | { error?: string };

  if (!response.ok) {
    if (response.status === 401) {
      logout();
    }
    const mensaje = 'error' in data && data.error ? data.error : 'No se pudo cargar tu perfil.';
    throw new Error(mensaje);
  }

  const actual = getCurrentSession();
  const perfil: Alumno = {
    ...(actual ?? {}),
    ...(data as Alumno),
    dni: (data as Alumno).dni ?? '',
    carreras: (data as Alumno).carreras ?? actual?.carreras ?? [],
    inscripciones: (data as Alumno).inscripciones ?? actual?.inscripciones ?? [],
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(perfil));
  return perfil;
}

/**
 * Cierra la sesión actual borrando los datos y el token guardados en el navegador.
 */
export function logout(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Devuelve el token JWT guardado en el navegador, o `null` si no hay sesión.
 */
export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

/**
 * Lee la fecha de expiración (`exp`) de un JWT en milisegundos, o `null` si no se puede leer.
 */
export function getTokenExpirationMs(token: string): number | null {
  try {
    const payloadBase64 = token.split('.')[1];
    if (!payloadBase64) return null;
    const payload = JSON.parse(atob(payloadBase64)) as { exp?: number };
    return typeof payload.exp === 'number' ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

/**
 * Lee si ya existe una sesión guardada en el navegador y verifica que el token no haya expirado.
 * Devuelve un `Alumno` si hay sesión válida, o `null` si no hay nadie logueado o expiró.
 */
export function getCurrentSession(): Alumno | null {
  const token = getAuthToken();
  if (token) {
    const expMs = getTokenExpirationMs(token);
    if (expMs !== null && Date.now() >= expMs) {
      logout();
      return null;
    }
  }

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
