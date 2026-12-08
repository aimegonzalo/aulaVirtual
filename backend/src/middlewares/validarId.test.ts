import { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import { describe, expect, it, vi } from "vitest";
import validarId from "./validarId";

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

describe("validarId middleware", () => {
  it("llama a next() cuando el parámetro es un ObjectId válido", () => {
    const idValido = new mongoose.Types.ObjectId().toString();
    const req = { params: { id: idValido } } as unknown as Request;
    const res = crearResMock();
    const next = vi.fn() as unknown as NextFunction;

    validarId("id")(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  it("responde 400 con el nombre del parámetro cuando el id es inválido", () => {
    const req = { params: { id: "no-es-objectid" } } as unknown as Request;
    const res = crearResMock();
    const next = vi.fn() as unknown as NextFunction;

    validarId("id")(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "id inválido" });
    expect(next).not.toHaveBeenCalled();
  });

  it("valida múltiples parámetros y reporta el parámetro exacto que falló", () => {
    const idValido = new mongoose.Types.ObjectId().toString();
    const req = {
      params: { id: idValido, materiaId: "invalido-123" },
    } as unknown as Request;
    const res = crearResMock();
    const next = vi.fn() as unknown as NextFunction;

    validarId("id", "materiaId")(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "materiaId inválido" });
    expect(next).not.toHaveBeenCalled();
  });
});
