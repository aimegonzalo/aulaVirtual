import { describe, expect, it } from "vitest";
import Usuario from "./Usuario";

describe("Modelo Usuario", () => {
  it("aplica defaults (rol alumno, activo true), normaliza email y calcula nombreCompleto", () => {
    const usuario = new Usuario({
      nombre: "  Lucía  ",
      apellido: "  Fernández ",
      email: "  LUCIA@Universidad.EDU.AR ",
      password: "secreto",
    });

    const error = usuario.validateSync();

    expect(error).toBeUndefined();
    expect(usuario.rol).toBe("alumno");
    expect(usuario.activo).toBe(true);
    expect(usuario.email).toBe("lucia@universidad.edu.ar");
    expect(usuario.get("nombreCompleto")).toBe("Lucía Fernández");
  });

  it("falla validación si falta un campo requerido o el rol no pertenece al enum", () => {
    const usuario = new Usuario({
      nombre: "Juan",
      apellido: "Pérez",
      email: "juan@universidad.edu.ar",
      rol: "invitado",
    });

    const error = usuario.validateSync();

    expect(error?.errors.password).toBeDefined();
    expect(error?.errors.rol).toBeDefined();
  });
});
