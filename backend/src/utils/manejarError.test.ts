import { Response } from "express";
import { describe, expect, it, vi } from "vitest";
import manejarError from "./manejarError";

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

describe("manejarError", () => {
  it("responde 400 cuando es un ValidationError de Mongoose", () => {
    const res = crearResMock();
    manejarError({ name: "ValidationError", message: "El nombre es requerido" }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "El nombre es requerido" });
  });

  it("responde 409 cuando ocurre un error de clave duplicada (code 11000)", () => {
    const res = crearResMock();
    manejarError({ code: 11000 }, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({ error: "Ya existe un registro con ese valor" });
  });

  it("responde 500 para errores inesperados", () => {
    const res = crearResMock();
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    manejarError(new Error("Falla inesperada"), res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Error del servidor" });
    consoleSpy.mockRestore();
  });
});
