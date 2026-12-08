import { describe, expect, it } from "vitest";
import Carrera from "./Carrera";

describe("Modelo Carrera", () => {
  it("valida correctamente una carrera con nombre y aplica trim", () => {
    const carrera = new Carrera({ nombre: "  Analista de Sistemas  " });
    const error = carrera.validateSync();

    expect(error).toBeUndefined();
    expect(carrera.nombre).toBe("Analista de Sistemas");
  });

  it("falla validación cuando falta el nombre", () => {
    const carrera = new Carrera({});
    const error = carrera.validateSync();

    expect(error?.errors.nombre).toBeDefined();
  });
});
