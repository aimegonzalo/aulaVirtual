import { describe, expect, it } from "vitest";
import Materia from "./Materia";

describe("Modelo Materia", () => {
  it("valida correctamente una materia con nombre y cargaHoraria >= 1 y aplica trim", () => {
    const materia = new Materia({ nombre: "  Programación Web  ", cargaHoraria: 6 });
    const error = materia.validateSync();

    expect(error).toBeUndefined();
    expect(materia.nombre).toBe("Programación Web");
  });

  it("falla validación cuando falta nombre o cargaHoraria es menor a 1", () => {
    const sinNombre = new Materia({ cargaHoraria: 4 });
    expect(sinNombre.validateSync()?.errors.nombre).toBeDefined();

    const cargaInvalida = new Materia({ nombre: "Álgebra", cargaHoraria: 0 });
    expect(cargaInvalida.validateSync()?.errors.cargaHoraria).toBeDefined();
  });
});
