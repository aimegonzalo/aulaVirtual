import { describe, expect, it } from "vitest";
import {
  mapearCarrera,
  mapearComision,
  mapearInscripcion,
  mapearMateria,
} from "./mapearAcademico";

describe("mapearAcademico", () => {
  it("mapearMateria convierte _id a id string", () => {
    expect(mapearMateria({ _id: 123, nombre: "Bases de Datos I", cargaHoraria: 4 })).toEqual({
      id: "123",
      nombre: "Bases de Datos I",
      cargaHoraria: 4,
    });
  });

  it("mapearCarrera mapea sus materias o devuelve [] si no es un array", () => {
    expect(
      mapearCarrera({
        _id: "car-1",
        nombre: "Analista de Sistemas",
        materias: [{ _id: "mat-1", nombre: "Programación", cargaHoraria: 6 }],
      })
    ).toEqual({
      id: "car-1",
      nombre: "Analista de Sistemas",
      materias: [{ id: "mat-1", nombre: "Programación", cargaHoraria: 6 }],
    });

    expect(mapearCarrera({ _id: "car-2", nombre: "Licenciatura" })).toEqual({
      id: "car-2",
      nombre: "Licenciatura",
      materias: [],
    });
  });

  it("mapearComision incluye cuposDisponibles solo cuando se pasa como número y usa fallback si materia no está populada", () => {
    const conCupos = mapearComision(
      {
        _id: "com-1",
        codigo: "PROG-1A",
        anio: 2026,
        cuatrimestre: 1,
        cupoMaximo: 30,
        turno: "NOCHE",
        materia: { _id: "mat-1", nombre: "Programación", cargaHoraria: 6 },
      },
      12
    );

    expect(conCupos).toEqual({
      id: "com-1",
      codigo: "PROG-1A",
      anio: 2026,
      cuatrimestre: 1,
      cupoMaximo: 30,
      cuposDisponibles: 12,
      turno: "NOCHE",
      materia: { id: "mat-1", nombre: "Programación", cargaHoraria: 6 },
    });

    const sinPopular = mapearComision({
      _id: "com-2",
      codigo: "MAT-1B",
      anio: 2026,
      cuatrimestre: 1,
      cupoMaximo: 40,
      turno: "TARDE",
      materia: "mat-99",
    });

    expect(sinPopular).not.toHaveProperty("cuposDisponibles");
    expect(sinPopular.materia).toEqual({ id: "mat-99", nombre: "", cargaHoraria: 0 });
  });

  it("mapearInscripcion normaliza notaFinal a null y mapea la comisión", () => {
    const resultado = mapearInscripcion({
      _id: "ins-1",
      fechaInscripcion: "2026-03-01",
      estado: "ACTIVA",
      comision: {
        _id: "com-1",
        codigo: "PROG-1A",
        anio: 2026,
        cuatrimestre: 1,
        cupoMaximo: 30,
        turno: "NOCHE",
        materia: { _id: "mat-1", nombre: "Programación", cargaHoraria: 6 },
      },
    });

    expect(resultado.id).toBe("ins-1");
    expect(resultado.notaFinal).toBeNull();
    expect(resultado.estado).toBe("ACTIVA");
    expect(resultado.comision.codigo).toBe("PROG-1A");
  });
});
