import type { EntityId, Material, TipoMaterial } from '../types/domain';
import { getAuthToken } from './authService';

const API_URL = 'http://localhost:3000/api';

async function fetchMateriales<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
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

  if (response.status === 204) {
    return undefined as T;
  }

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

export async function getMaterialesComision(comisionId: EntityId): Promise<Material[]> {
  return fetchMateriales<Material[]>(`/comisiones/${comisionId}/materiales`);
}

export async function crearMaterial(
  comisionId: EntityId,
  datos: { titulo: string; descripcion: string; urlRecurso: string; tipo: TipoMaterial }
): Promise<Material> {
  return fetchMateriales<Material>(`/comisiones/${comisionId}/materiales`, {
    method: 'POST',
    body: JSON.stringify(datos),
  });
}

export async function eliminarMaterial(materialId: EntityId): Promise<void> {
  return fetchMateriales<void>(`/materiales/${materialId}`, {
    method: 'DELETE',
  });
}
