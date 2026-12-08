import express from "express";
import mongoose from "mongoose";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Carrera from "../models/Carrera";
import Materia from "../models/Materia";
import carrerasRouter from "./carreras";

vi.mock("../models/Carrera", () => ({
  default: {
    create: vi.fn(),
    find: vi.fn(),
    findById: vi.fn(),
    findByIdAndUpdate: vi.fn(),
    findByIdAndDelete: vi.fn(),
  },
}));

vi.mock("../models/Materia", () => ({
  default: {
    findById: vi.fn(),
  },
}));

const app = express();
app.use(express.json());
app.use("/api/carreras", carrerasRouter);

const carreraId = new mongoose.Types.ObjectId().toString();
const materiaId = new mongoose.Types.ObjectId().toString();

describe("Rutas /api/carreras", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GET /api/carreras devuelve 200 con carreras populadas", async () => {
    const lista = [{ _id: carreraId, nombre: "Analista de Sistemas", materias: [] }];
    const populateMock = vi.fn().mockResolvedValue(lista);
    vi.mocked(Carrera.find).mockReturnValue({ populate: populateMock } as never);

    const res = await request(app).get("/api/carreras");

    expect(res.status).toBe(200);
    expect(res.body).toEqual(lista);
    expect(populateMock).toHaveBeenCalledWith("materias");
  });

  it("POST /api/carreras crea una carrera (201) y devuelve 409 si está duplicada", async () => {
    const creada = { _id: carreraId, nombre: "Analista de Sistemas", materias: [] };
    vi.mocked(Carrera.create).mockResolvedValueOnce(creada as never);

    const resOk = await request(app)
      .post("/api/carreras")
      .send({ nombre: "Analista de Sistemas" });
    expect(resOk.status).toBe(201);
    expect(resOk.body).toEqual(creada);

    vi.mocked(Carrera.create).mockRejectedValueOnce({ code: 11000 });
    const resDup = await request(app)
      .post("/api/carreras")
      .send({ nombre: "Analista de Sistemas" });
    expect(resDup.status).toBe(409);
    expect(resDup.body).toEqual({ error: "Ya existe un registro con ese valor" });
  });

  it("GET /api/carreras/:id valida el ID (400) y devuelve 404 si no existe", async () => {
    const resInvalido = await request(app).get("/api/carreras/123");
    expect(resInvalido.status).toBe(400);
    expect(resInvalido.body).toEqual({ error: "id inválido" });

    const populateMock = vi.fn().mockResolvedValue(null);
    vi.mocked(Carrera.findById).mockReturnValue({ populate: populateMock } as never);

    const resNoExiste = await request(app).get(`/api/carreras/${carreraId}`);
    expect(resNoExiste.status).toBe(404);
    expect(resNoExiste.body).toEqual({ error: "Carrera no encontrada" });
  });

  it("POST /api/carreras/:id/materias valida materiaId, existencia de materia y agrega con $addToSet", async () => {
    const resMatInvalida = await request(app)
      .post(`/api/carreras/${carreraId}/materias`)
      .send({ materiaId: "invalido" });
    expect(resMatInvalida.status).toBe(400);
    expect(resMatInvalida.body).toEqual({ error: "materiaId inválido" });

    vi.mocked(Materia.findById).mockResolvedValueOnce(null as never);
    const resMatNoExiste = await request(app)
      .post(`/api/carreras/${carreraId}/materias`)
      .send({ materiaId });
    expect(resMatNoExiste.status).toBe(404);
    expect(resMatNoExiste.body).toEqual({ error: "Materia no encontrada" });

    const carreraActualizada = {
      _id: carreraId,
      nombre: "Analista de Sistemas",
      materias: [{ _id: materiaId, nombre: "Bases de Datos I" }],
    };
    vi.mocked(Materia.findById).mockResolvedValueOnce({ _id: materiaId } as never);
    const populateMock = vi.fn().mockResolvedValue(carreraActualizada);
    vi.mocked(Carrera.findByIdAndUpdate).mockReturnValue({ populate: populateMock } as never);

    const resOk = await request(app)
      .post(`/api/carreras/${carreraId}/materias`)
      .send({ materiaId });

    expect(resOk.status).toBe(200);
    expect(resOk.body).toEqual(carreraActualizada);
    expect(Carrera.findByIdAndUpdate).toHaveBeenCalledWith(
      carreraId,
      { $addToSet: { materias: materiaId } },
      { new: true }
    );
  });

  it("DELETE /api/carreras/:id/materias/:materiaId valida ambos IDs y quita la materia con $pull", async () => {
    const resInvalido = await request(app).delete(
      `/api/carreras/${carreraId}/materias/id-invalido`
    );
    expect(resInvalido.status).toBe(400);
    expect(resInvalido.body).toEqual({ error: "materiaId inválido" });

    const carreraActualizada = { _id: carreraId, nombre: "Analista", materias: [] };
    const populateMock = vi.fn().mockResolvedValue(carreraActualizada);
    vi.mocked(Carrera.findByIdAndUpdate).mockReturnValue({ populate: populateMock } as never);

    const resOk = await request(app).delete(`/api/carreras/${carreraId}/materias/${materiaId}`);

    expect(resOk.status).toBe(200);
    expect(resOk.body).toEqual(carreraActualizada);
    expect(Carrera.findByIdAndUpdate).toHaveBeenCalledWith(
      carreraId,
      { $pull: { materias: materiaId } },
      { new: true }
    );
  });

  it("DELETE /api/carreras/:id devuelve 204 al eliminar o 404 si no existe", async () => {
    vi.mocked(Carrera.findByIdAndDelete).mockResolvedValueOnce({ _id: carreraId } as never);
    const resOk = await request(app).delete(`/api/carreras/${carreraId}`);
    expect(resOk.status).toBe(204);

    vi.mocked(Carrera.findByIdAndDelete).mockResolvedValueOnce(null as never);
    const resNoExiste = await request(app).delete(`/api/carreras/${carreraId}`);
    expect(resNoExiste.status).toBe(404);
  });
});
