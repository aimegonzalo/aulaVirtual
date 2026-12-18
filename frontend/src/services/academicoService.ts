import type { Carrera, Comision, EntityId, Inscripcion } from '../types/domain';
import { getAuthToken } from './authService';

const API_URL = 'http://localhost:3000/api';

async function fetchConAuth<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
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

export async function getComisiones(): Promise<Comision[]> {
  return fetchConAuth<Comision[]>('/comisiones');
}

export async function getMisInscripciones(): Promise<Inscripcion[]> {
  return fetchConAuth<Inscripcion[]>('/inscripciones/mias');
}

export async function inscribirse(comisionId: EntityId): Promise<Inscripcion> {
  return fetchConAuth<Inscripcion>('/inscripciones', {
    method: 'POST',
    body: JSON.stringify({ comisionId }),
  });
}

export async function darseDeBaja(inscripcionId: EntityId): Promise<Inscripcion> {
  return fetchConAuth<Inscripcion>(`/inscripciones/${inscripcionId}/baja`, {
    method: 'PATCH',
  });
}

interface CarreraApi {
  _id?: string;
  id?: EntityId;
  nombre: string;
  materias?: Array<{ _id?: string; id?: EntityId; nombre: string; cargaHoraria: number }>;
}

export async function getCarreras(): Promise<Carrera[]> {
  const lista = await fetchConAuth<CarreraApi[]>('/carreras');
  return lista.map((c) => ({
    id: c.id ?? c._id ?? '',
    nombre: c.nombre,
    materias: (c.materias ?? []).map((m) => ({
      id: m.id ?? m._id ?? '',
      nombre: m.nombre,
      cargaHoraria: m.cargaHoraria,
    })),
  }));
}

export async function asignarMiCarrera(carreraId: EntityId): Promise<void> {
  await fetchConAuth('/usuarios/me/carreras', {
    method: 'POST',
    body: JSON.stringify({ carreraId }),
  });
}
