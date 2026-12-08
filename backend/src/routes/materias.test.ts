import express from "express";
import mongoose from "mongoose";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Carrera from "../models/Carrera";
import Materia from "../models/Materia";
import materiasRouter from "./materias";

vi.mock("../models/Materia", () => ({
  default: {
    create: vi.fn(),
    find: vi.fn(),
    findById: vi.fn(),
    findByIdAndUpdate: vi.fn(),
    findByIdAndDelete: vi.fn(),
  },
}));

vi.mock("../models/Carrera", () => ({
  default: {
    updateMany: vi.fn(),
  },
}));

const app = express();
app.use(express.json());
app.use("/api/materias", materiasRouter);

const idValido = new mongoose.Types.ObjectId().toString();

describe("Rutas /api/materias", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GET /api/materias devuelve 200 y el listado de materias", async () => {
    const lista = [{ _id: idValido, nombre: "Bases de Datos I", cargaHoraria: 4 }];
    vi.mocked(Materia.find).mockResolvedValue(lista as never);

    const res = await request(app).get("/api/materias");

    expect(res.status).toBe(200);
    expect(res.body).toEqual(lista);
  });

  it("POST /api/materias crea una materia y devuelve 201", async () => {
    const nueva = { _id: idValido, nombre: "Programación Web", cargaHoraria: 6 };
    vi.mocked(Materia.create).mockResolvedValue(nueva as never);

    const res = await request(app)
      .post("/api/materias")
      .send({ nombre: "Programación Web", cargaHoraria: 6 });

    expect(res.status).toBe(201);
    expect(res.body).toEqual(nueva);
    expect(Materia.create).toHaveBeenCalledWith({ nombre: "Programación Web", cargaHoraria: 6 });
  });

  it("POST /api/materias devuelve 400 si falla la validación de Mongoose", async () => {
    vi.mocked(Materia.create).mockRejectedValue({
      name: "ValidationError",
      message: "cargaHoraria es requerida",
    });

    const res = await request(app).post("/api/materias").send({ nombre: "Sin carga" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "cargaHoraria es requerida" });
  });

  it("GET /api/materias/:id devuelve 400 con ID inválido y 404 si no existe", async () => {
    const resInvalido = await request(app).get("/api/materias/id-malo");
    expect(resInvalido.status).toBe(400);
    expect(resInvalido.body).toEqual({ error: "id inválido" });

    vi.mocked(Materia.findById).mockResolvedValue(null as never);
    const resNoExiste = await request(app).get(`/api/materias/${idValido}`);
    expect(resNoExiste.status).toBe(404);
    expect(resNoExiste.body).toEqual({ error: "Materia no encontrada" });
  });

  it("PUT /api/materias/:id actualiza la materia y devuelve 200", async () => {
    const actualizada = { _id: idValido, nombre: "Programación II", cargaHoraria: 8 };
    vi.mocked(Materia.findByIdAndUpdate).mockResolvedValue(actualizada as never);

    const res = await request(app)
      .put(`/api/materias/${idValido}`)
      .send({ nombre: "Programación II", cargaHoraria: 8 });

    expect(res.status).toBe(200);
    expect(res.body).toEqual(actualizada);
  });

  it("DELETE /api/materias/:id elimina la materia, la quita de Carrera y devuelve 204", async () => {
    vi.mocked(Materia.findByIdAndDelete).mockResolvedValue({ _id: idValido } as never);
    vi.mocked(Carrera.updateMany).mockResolvedValue({ modifiedCount: 1 } as never);

    const res = await request(app).delete(`/api/materias/${idValido}`);

    expect(res.status).toBe(204);
    expect(Carrera.updateMany).toHaveBeenCalledWith(
      { materias: idValido },
      { $pull: { materias: idValido } }
    );
  });
});
