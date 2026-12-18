import express from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Carrera from "../models/Carrera";
import Usuario from "../models/Usuario";
import usuariosRouter from "./usuarios";

vi.mock("../models/Usuario", () => ({
  default: {
    findById: vi.fn(),
    findByIdAndUpdate: vi.fn(),
    find: vi.fn(),
    create: vi.fn(),
    findByIdAndDelete: vi.fn(),
  },
}));

vi.mock("../models/Carrera", () => ({
  default: {
    findById: vi.fn(),
  },
}));

const app = express();
app.use(express.json());
app.use("/api/usuarios", usuariosRouter);

const userId = new mongoose.Types.ObjectId().toString();
const carreraId = new mongoose.Types.ObjectId().toString();

describe("Rutas /api/usuarios", () => {
  const originalSecret = process.env.JWT_SECRET;
  let tokenValido = "";

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.JWT_SECRET = "secreto-test";
    tokenValido = jwt.sign({ id: userId, rol: "alumno" }, "secreto-test");
  });

  afterEach(() => {
    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  });

  it("GET /api/usuarios/me requiere autenticación (401) y devuelve el usuario si existe", async () => {
    const resSinToken = await request(app).get("/api/usuarios/me");
    expect(resSinToken.status).toBe(401);

    const usuario = { _id: userId, email: "lucia@uni.edu", nombre: "Lucía" };
    const selectMock = vi.fn().mockResolvedValue(usuario);
    vi.mocked(Usuario.findById).mockReturnValue({ select: selectMock } as never);

    const resOk = await request(app)
      .get("/api/usuarios/me")
      .set("Authorization", `Bearer ${tokenValido}`);

    expect(resOk.status).toBe(200);
    expect(resOk.body).toEqual(usuario);
    expect(selectMock).toHaveBeenCalledWith("-password");
  });

  it("PUT /api/usuarios/me valida campos obligatorios (400) y actualiza perfilCompleto", async () => {
    const resIncompleto = await request(app)
      .put("/api/usuarios/me")
      .set("Authorization", `Bearer ${tokenValido}`)
      .send({ nombre: "Lucía", apellido: "", dni: "12345678" });

    expect(resIncompleto.status).toBe(400);
    expect(resIncompleto.body).toEqual({ error: "Nombre, apellido y DNI son obligatorios" });

    const actualizado = {
      _id: userId,
      nombre: "Lucía",
      apellido: "Fernández",
      dni: "12345678",
      perfilCompleto: true,
    };
    const selectMock = vi.fn().mockResolvedValue(actualizado);
    vi.mocked(Usuario.findByIdAndUpdate).mockReturnValue({ select: selectMock } as never);

    const resOk = await request(app)
      .put("/api/usuarios/me")
      .set("Authorization", `Bearer ${tokenValido}`)
      .send({ nombre: " Lucía ", apellido: " Fernández ", dni: " 12345678 " });

    expect(resOk.status).toBe(200);
    expect(resOk.body).toEqual(actualizado);
    expect(Usuario.findByIdAndUpdate).toHaveBeenCalledWith(
      userId,
      { nombre: "Lucía", apellido: "Fernández", dni: "12345678", perfilCompleto: true },
      { new: true, runValidators: true }
    );
  });

  it("POST /api/usuarios/me/carreras valida carreraId (400), existencia (404) y asigna carrera (200)", async () => {
    const resIdMalo = await request(app)
      .post("/api/usuarios/me/carreras")
      .set("Authorization", `Bearer ${tokenValido}`)
      .send({ carreraId: "invalido" });
    expect(resIdMalo.status).toBe(400);
    expect(resIdMalo.body).toEqual({ error: "carreraId inválido" });

    vi.mocked(Carrera.findById).mockResolvedValueOnce(null as never);
    const resNoExiste = await request(app)
      .post("/api/usuarios/me/carreras")
      .set("Authorization", `Bearer ${tokenValido}`)
      .send({ carreraId });
    expect(resNoExiste.status).toBe(404);
    expect(resNoExiste.body).toEqual({ error: "Carrera no encontrada" });

    const usuarioActualizado = { _id: userId, carreras: [{ _id: carreraId, nombre: "Sistemas" }] };
    vi.mocked(Carrera.findById).mockResolvedValueOnce({ _id: carreraId } as never);
    const populateMock = vi.fn().mockResolvedValue(usuarioActualizado);
    const selectMock = vi.fn().mockReturnValue({ populate: populateMock });
    vi.mocked(Usuario.findByIdAndUpdate).mockReturnValue({ select: selectMock } as never);

    const resOk = await request(app)
      .post("/api/usuarios/me/carreras")
      .set("Authorization", `Bearer ${tokenValido}`)
      .send({ carreraId });

    expect(resOk.status).toBe(200);
    expect(resOk.body).toEqual(usuarioActualizado);
  });
});
