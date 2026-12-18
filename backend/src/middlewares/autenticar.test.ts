import { NextFunction, Response } from "express";
import jwt from "jsonwebtoken";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import autenticar, { AuthRequest } from "./autenticar";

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

describe("autenticar middleware", () => {
  const originalSecret = process.env.JWT_SECRET;

  beforeEach(() => {
    process.env.JWT_SECRET = "secreto-test";
  });

  afterEach(() => {
    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  });

  it("responde 401 si falta el header Authorization o no tiene prefijo Bearer", () => {
    const reqSinHeader = { headers: {} } as AuthRequest;
    const res1 = crearResMock();
    const next1 = vi.fn() as unknown as NextFunction;

    autenticar(reqSinHeader, res1, next1);
    expect(res1.status).toHaveBeenCalledWith(401);
    expect(res1.json).toHaveBeenCalledWith({ error: "Token no proporcionado" });
    expect(next1).not.toHaveBeenCalled();

    const reqSinBearer = { headers: { authorization: "Basic abc" } } as AuthRequest;
    const res2 = crearResMock();
    autenticar(reqSinBearer, res2, next1);
    expect(res2.status).toHaveBeenCalledWith(401);
  });

  it("responde 500 si JWT_SECRET no está configurado", () => {
    delete process.env.JWT_SECRET;
    const req = { headers: { authorization: "Bearer token-cualquiera" } } as AuthRequest;
    const res = crearResMock();
    const next = vi.fn() as unknown as NextFunction;

    autenticar(req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "JWT_SECRET no configurado en el servidor" });
    expect(next).not.toHaveBeenCalled();
  });

  it("responde 401 si el token es inválido o expirado", () => {
    const req = { headers: { authorization: "Bearer token.invalido.jwt" } } as AuthRequest;
    const res = crearResMock();
    const next = vi.fn() as unknown as NextFunction;

    autenticar(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: "Token inválido o expirado" });
    expect(next).not.toHaveBeenCalled();
  });

  it("asigna userId y userRol y llama a next() cuando el token es válido", () => {
    const token = jwt.sign({ id: "user-123", rol: "alumno" }, "secreto-test");
    const req = { headers: { authorization: `Bearer ${token}` } } as AuthRequest;
    const res = crearResMock();
    const next = vi.fn() as unknown as NextFunction;

    autenticar(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(req.userId).toBe("user-123");
    expect(req.userRol).toBe("alumno");
  });
});
