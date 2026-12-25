import type { Carrera, Comision, EntityId, Materia, RolUsuario, Turno } from '../types/domain';
import { getAuthToken } from './authService';

const API_URL = 'http://localhost:3000/api';

export interface UsuarioAdmin {
  id: EntityId;
  nombre: string;
  apellido: string;
  email: string;
  dni: string;
  rol: RolUsuario;
  activo: boolean;
  perfilCompleto: boolean;
  carreras: Carrera[];
}

async function fetchAdmin<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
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

export async function getUsuariosAdmin(): Promise<UsuarioAdmin[]> {
  return fetchAdmin<UsuarioAdmin[]>('/admin/usuarios');
}

export async function actualizarUsuarioAdmin(
  id: EntityId,
  datos: { rol?: RolUsuario; activo?: boolean; carreraId?: EntityId }
): Promise<UsuarioAdmin> {
  return fetchAdmin<UsuarioAdmin>(`/admin/usuarios/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(datos),
  });
}

interface MateriaApi {
  _id?: string;
  id?: EntityId;
  nombre: string;
  cargaHoraria: number;
}

export async function getMaterias(): Promise<Materia[]> {
  const lista = await fetchAdmin<MateriaApi[]>('/materias');
  return lista.map((m) => ({
    id: m.id ?? m._id ?? '',
    nombre: m.nombre,
    cargaHoraria: m.cargaHoraria,
  }));
}

export async function crearMateria(datos: {
  nombre: string;
  cargaHoraria: number;
}): Promise<Materia> {
  const m = await fetchAdmin<MateriaApi>('/materias', {
    method: 'POST',
    body: JSON.stringify(datos),
  });
  return { id: m.id ?? m._id ?? '', nombre: m.nombre, cargaHoraria: m.cargaHoraria };
}

export async function crearCarrera(nombre: string): Promise<void> {
  await fetchAdmin('/carreras', {
    method: 'POST',
    body: JSON.stringify({ nombre }),
  });
}

export async function agregarMateriaACarrera(
  carreraId: EntityId,
  materiaId: EntityId
): Promise<void> {
  await fetchAdmin(`/carreras/${carreraId}/materias`, {
    method: 'POST',
    body: JSON.stringify({ materiaId }),
  });
}

export async function crearComision(datos: {
  codigo: string;
  anio: number;
  cuatrimestre: number;
  cupoMaximo: number;
  turno: Turno;
  materia: EntityId;
  docente?: EntityId;
}): Promise<Comision> {
  return fetchAdmin<Comision>('/comisiones', {
    method: 'POST',
    body: JSON.stringify(datos),
  });
}

export async function asignarDocenteComision(
  comisionId: EntityId,
  docenteId: EntityId | null
): Promise<Comision> {
  return fetchAdmin<Comision>(`/admin/comisiones/${comisionId}/docente`, {
    method: 'PATCH',
    body: JSON.stringify({ docenteId }),
  });
}
