import express from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Comision from "../models/Comision";
import Inscripcion from "../models/Inscripcion";
import inscripcionesRouter from "./inscripciones";

vi.mock("../models/Comision", () => ({
  default: {
    findById: vi.fn(),
  },
}));

vi.mock("../models/Inscripcion", () => ({
  default: {
    find: vi.fn(),
    findOne: vi.fn(),
    findById: vi.fn(),
    findOneAndUpdate: vi.fn(),
    countDocuments: vi.fn(),
    create: vi.fn(),
  },
}));

const app = express();
app.use(express.json());
app.use("/api/inscripciones", inscripcionesRouter);

const userId = new mongoose.Types.ObjectId().toString();
const comisionId = new mongoose.Types.ObjectId().toString();
const inscripcionId = new mongoose.Types.ObjectId().toString();

const inscripcionPopulada = {
  _id: inscripcionId,
  fechaInscripcion: "2026-03-01",
  notaFinal: null,
  estado: "ACTIVA",
  comision: {
    _id: comisionId,
    codigo: "PROG-1A",
    anio: 2026,
    cuatrimestre: 1,
    cupoMaximo: 30,
    turno: "NOCHE",
    materia: { _id: "mat-1", nombre: "Programación", cargaHoraria: 6 },
  },
};

function mockCadenaFindById(resultado: unknown) {
  const lean = vi.fn().mockResolvedValue(resultado);
  const populate = vi.fn().mockReturnValue({ lean });
  return { populate };
}

describe("Rutas /api/inscripciones", () => {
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

  it("requiere token en GET /mias, POST / y PATCH /:id/baja (401)", async () => {
    expect((await request(app).get("/api/inscripciones/mias")).status).toBe(401);
    expect((await request(app).post("/api/inscripciones").send({ comisionId })).status).toBe(401);
    expect((await request(app).patch(`/api/inscripciones/${inscripcionId}/baja`)).status).toBe(401);
  });

  it("GET /api/inscripciones/mias devuelve las inscripciones mapeadas del alumno", async () => {
    vi.mocked(Inscripcion.find).mockReturnValue(mockCadenaFindById([inscripcionPopulada]) as never);

    const res = await request(app)
      .get("/api/inscripciones/mias")
      .set("Authorization", `Bearer ${tokenValido}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].id).toBe(inscripcionId);
    expect(Inscripcion.find).toHaveBeenCalledWith({ alumno: userId });
  });

  it("POST /api/inscripciones valida comisionId (400), existencia (404) y duplicado activo (409)", async () => {
    const resIdMalo = await request(app)
      .post("/api/inscripciones")
      .set("Authorization", `Bearer ${tokenValido}`)
      .send({ comisionId: "invalido" });
    expect(resIdMalo.status).toBe(400);

    vi.mocked(Comision.findById).mockResolvedValueOnce(null as never);
    const resNoExiste = await request(app)
      .post("/api/inscripciones")
      .set("Authorization", `Bearer ${tokenValido}`)
      .send({ comisionId });
    expect(resNoExiste.status).toBe(404);

    vi.mocked(Comision.findById).mockResolvedValueOnce({ _id: comisionId, cupoMaximo: 30 } as never);
    vi.mocked(Inscripcion.findOne).mockResolvedValueOnce({ estado: "ACTIVA" } as never);
    const resDup = await request(app)
      .post("/api/inscripciones")
      .set("Authorization", `Bearer ${tokenValido}`)
      .send({ comisionId });
    expect(resDup.status).toBe(409);
    expect(resDup.body).toEqual({ error: "Ya estás inscripto en esta comisión" });
  });

  it("POST /api/inscripciones devuelve 409 si no hay cupo disponible", async () => {
    vi.mocked(Comision.findById).mockResolvedValue({ _id: comisionId, cupoMaximo: 1 } as never);
    vi.mocked(Inscripcion.findOne).mockResolvedValue(null as never);
    vi.mocked(Inscripcion.countDocuments).mockResolvedValue(1);

    const res = await request(app)
      .post("/api/inscripciones")
      .set("Authorization", `Bearer ${tokenValido}`)
      .send({ comisionId });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: "La comisión no tiene cupo disponible" });
  });

  it("POST /api/inscripciones crea inscripción (201) y también reactiva una previa en BAJA", async () => {
    vi.mocked(Comision.findById).mockResolvedValue({ _id: comisionId, cupoMaximo: 30 } as never);
    vi.mocked(Inscripcion.countDocuments).mockResolvedValue(5);

    // Caso 1: inscripción nueva
    vi.mocked(Inscripcion.findOne).mockResolvedValueOnce(null as never);
    vi.mocked(Inscripcion.create).mockResolvedValueOnce({ _id: inscripcionId } as never);
    vi.mocked(Inscripcion.findById).mockReturnValueOnce(mockCadenaFindById(inscripcionPopulada) as never);

    const resNueva = await request(app)
      .post("/api/inscripciones")
      .set("Authorization", `Bearer ${tokenValido}`)
      .send({ comisionId });
    expect(resNueva.status).toBe(201);
    expect(resNueva.body.id).toBe(inscripcionId);

    // Caso 2: reactivación desde BAJA
    const saveMock = vi.fn().mockResolvedValue(undefined);
    const previa = { _id: inscripcionId, estado: "BAJA", fechaInscripcion: "2026-01-01", save: saveMock };
    vi.mocked(Inscripcion.findOne).mockResolvedValueOnce(previa as never);
    vi.mocked(Inscripcion.findById).mockReturnValueOnce(mockCadenaFindById(inscripcionPopulada) as never);

    const resReactivada = await request(app)
      .post("/api/inscripciones")
      .set("Authorization", `Bearer ${tokenValido}`)
      .send({ comisionId });
    expect(resReactivada.status).toBe(201);
    expect(previa.estado).toBe("ACTIVA");
    expect(saveMock).toHaveBeenCalledTimes(1);
  });

  it("PATCH /api/inscripciones/:id/baja valida ID (400), maneja inexistente (404) y da de baja (200)", async () => {
    const resIdMalo = await request(app)
      .patch("/api/inscripciones/id-malo/baja")
      .set("Authorization", `Bearer ${tokenValido}`);
    expect(resIdMalo.status).toBe(400);

    vi.mocked(Inscripcion.findOneAndUpdate).mockReturnValueOnce(mockCadenaFindById(null) as never);
    const resNoExiste = await request(app)
      .patch(`/api/inscripciones/${inscripcionId}/baja`)
      .set("Authorization", `Bearer ${tokenValido}`);
    expect(resNoExiste.status).toBe(404);

    const dadaDeBaja = { ...inscripcionPopulada, estado: "BAJA" };
    vi.mocked(Inscripcion.findOneAndUpdate).mockReturnValueOnce(mockCadenaFindById(dadaDeBaja) as never);
    const resOk = await request(app)
      .patch(`/api/inscripciones/${inscripcionId}/baja`)
      .set("Authorization", `Bearer ${tokenValido}`);

    expect(resOk.status).toBe(200);
    expect(resOk.body.estado).toBe("BAJA");
  });
});
