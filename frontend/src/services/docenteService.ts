import type { Comision, EntityId, EstadoInscripcion, InscripcionDocente } from '../types/domain';
import { getAuthToken } from './authService';

const API_URL = 'http://localhost:3000/api';

async function fetchDocente<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  if (!token) {
    throw new Error('No hay sesión activa.');
  }

  const response = await fetch(`${API_URL}${ruta}`, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(opciones.headers ?? {}),
    },
  });

  const data = (await response.json()) as T | { error?: string };
  if (!response.ok) {
    const mensaje =
      typeof data === 'object' && data !== null && 'error' in data && data.error
        ? data.error
        : 'Error al comunicarse con el servidor.';
    throw new Error(mensaje);
  }

  return data as T;
}

export async function getComisionesDocente(): Promise<Comision[]> {
  return fetchDocente<Comision[]>('/docente/comisiones');
}

export async function getInscripcionesComision(comisionId: EntityId): Promise<InscripcionDocente[]> {
  return fetchDocente<InscripcionDocente[]>(`/docente/comisiones/${comisionId}/inscripciones`);
}

export async function calificarInscripcion(
  inscripcionId: EntityId,
  datos: { notaFinal: number | null; estado: EstadoInscripcion }
): Promise<InscripcionDocente> {
  return fetchDocente<InscripcionDocente>(`/docente/inscripciones/${inscripcionId}/calificar`, {
    method: 'PATCH',
    body: JSON.stringify(datos),
  });
}
