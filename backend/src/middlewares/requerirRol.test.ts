import { NextFunction, Response } from "express";
import { describe, expect, it, vi } from "vitest";
import { AuthRequest } from "./autenticar";
import requerirRol from "./requerirRol";

function crearResMock() {
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  };
  return res as unknown as Response & {
    status: ReturnType<typeof vi.fn>;
    json: ReturnType<typeof vi.fn>;
  };
}

describe("requerirRol middleware", () => {
  it("responde 403 si no hay userRol o el rol no está permitido", () => {
    const next = vi.fn() as unknown as NextFunction;

    const resSinRol = crearResMock();
    requerirRol("admin")({} as AuthRequest, resSinRol, next);
    expect(resSinRol.status).toHaveBeenCalledWith(403);
    expect(resSinRol.json).toHaveBeenCalledWith({
      error: "No tenés permisos para realizar esta acción",
    });

    const resRolInvalido = crearResMock();
    requerirRol("docente", "admin")({ userRol: "alumno" } as AuthRequest, resRolInvalido, next);
    expect(resRolInvalido.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("llama a next() cuando el rol está entre los permitidos", () => {
    const next = vi.fn() as unknown as NextFunction;
    const res = crearResMock();

    requerirRol("docente", "admin")({ userRol: "docente" } as AuthRequest, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });
});
