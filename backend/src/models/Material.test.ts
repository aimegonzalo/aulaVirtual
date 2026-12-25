import mongoose from "mongoose";
import { describe, expect, it } from "vitest";
import Material from "./Material";

describe("Modelo Material", () => {
  it("valida correctamente un material y aplica trim y defaults", () => {
    const material = new Material({
      titulo: "  Guía de Ejercicios  ",
      urlRecurso: "  https://ejemplo.com/guia.pdf  ",
      tipo: "PDF",
      comision: new mongoose.Types.ObjectId(),
    });

    const error = material.validateSync();

    expect(error).toBeUndefined();
    expect(material.titulo).toBe("Guía de Ejercicios");
    expect(material.urlRecurso).toBe("https://ejemplo.com/guia.pdf");
    expect(material.descripcion).toBe("");
    expect(material.fechaPublicacion).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("falla validación si faltan campos requeridos o el tipo no pertenece al enum", () => {
    const material = new Material({
      titulo: "Video",
      tipo: "AUDIO",
    });

    const error = material.validateSync();

    expect(error?.errors.urlRecurso).toBeDefined();
    expect(error?.errors.comision).toBeDefined();
    expect(error?.errors.tipo).toBeDefined();
  });
});
