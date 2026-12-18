interface DocConId {
  _id: unknown;
  [key: string]: unknown;
}

export function mapearMateria(m: DocConId) {
  return {
    id: String(m._id),
    nombre: m.nombre,
    cargaHoraria: m.cargaHoraria,
  };
}

export function mapearCarrera(c: DocConId) {
  const materias = Array.isArray(c.materias) ? (c.materias as DocConId[]).map(mapearMateria) : [];
  return {
    id: String(c._id),
    nombre: c.nombre,
    materias,
  };
}

export function mapearComision(c: DocConId, cuposDisponibles?: number) {
  const materia = c.materia && typeof c.materia === "object"
    ? mapearMateria(c.materia as DocConId)
    : { id: String(c.materia ?? ""), nombre: "", cargaHoraria: 0 };

  return {
    id: String(c._id),
    codigo: c.codigo,
    anio: c.anio,
    cuatrimestre: c.cuatrimestre,
    cupoMaximo: c.cupoMaximo,
    ...(typeof cuposDisponibles === "number" ? { cuposDisponibles } : {}),
    turno: c.turno,
    materia,
  };
}

export function mapearInscripcion(i: DocConId) {
  return {
    id: String(i._id),
    fechaInscripcion: i.fechaInscripcion,
    notaFinal: i.notaFinal ?? null,
    estado: i.estado,
    comision: mapearComision(i.comision as DocConId),
  };
}
