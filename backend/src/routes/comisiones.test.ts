import express from "express";
import mongoose from "mongoose";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Comision from "../models/Comision";
import Inscripcion from "../models/Inscripcion";
import Materia from "../models/Materia";
import comisionesRouter from "./comisiones";

vi.mock("../models/Comision", () => ({
  default: {
    find: vi.fn(),
    create: vi.fn(),
    findById: vi.fn(),
  },
}));

vi.mock("../models/Inscripcion", () => ({
  default: {
    aggregate: vi.fn(),
  },
}));

vi.mock("../models/Materia", () => ({
  default: {
    findById: vi.fn(),
  },
}));

const app = express();
app.use(express.json());
app.use("/api/comisiones", comisionesRouter);

const comisionId1 = new mongoose.Types.ObjectId().toString();
const comisionId2 = new mongoose.Types.ObjectId().toString();
const materiaId = new mongoose.Types.ObjectId().toString();

describe("Rutas /api/comisiones", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GET /api/comisiones devuelve las comisiones con cuposDisponibles calculados y acotados en 0", async () => {
    const comisionesDb = [
      {
        _id: comisionId1,
        codigo: "PROG-1A",
        anio: 2026,
        cuatrimestre: 1,
        cupoMaximo: 30,
        turno: "NOCHE",
        materia: { _id: materiaId, nombre: "Programación", cargaHoraria: 6 },
      },
      {
        _id: comisionId2,
        codigo: "PROG-1B",
        anio: 2026,
        cuatrimestre: 1,
        cupoMaximo: 2,
        turno: "TARDE",
        materia: { _id: materiaId, nombre: "Programación", cargaHoraria: 6 },
      },
    ];

    const leanMock = vi.fn().mockResolvedValue(comisionesDb);
    const populateMock = vi.fn().mockReturnValue({ lean: leanMock });
    vi.mocked(Comision.find).mockReturnValue({ populate: populateMock } as never);

    vi.mocked(Inscripcion.aggregate).mockResolvedValue([
      { _id: comisionId1, total: 10 },
      { _id: comisionId2, total: 5 },
    ] as never);

    const res = await request(app).get("/api/comisiones");

    expect(res.status).toBe(200);
    expect(res.body[0].cuposDisponibles).toBe(20);
    expect(res.body[1].cuposDisponibles).toBe(0);
  });

  it("POST /api/comisiones valida materia (400), existencia (404) y crea comisión (201)", async () => {
    const resInvalida = await request(app).post("/api/comisiones").send({ materia: "mala" });
    expect(resInvalida.status).toBe(400);
    expect(resInvalida.body).toEqual({ error: "materia inválida" });

    vi.mocked(Materia.findById).mockResolvedValueOnce(null as never);
    const resNoExiste = await request(app).post("/api/comisiones").send({ materia: materiaId });
    expect(resNoExiste.status).toBe(404);
    expect(resNoExiste.body).toEqual({ error: "Materia no encontrada" });

    const creada = {
      _id: comisionId1,
      codigo: "PROG-1A",
      anio: 2026,
      cuatrimestre: 1,
      cupoMaximo: 30,
      turno: "NOCHE",
      materia: { _id: materiaId, nombre: "Programación", cargaHoraria: 6 },
    };
    vi.mocked(Materia.findById).mockResolvedValueOnce({ _id: materiaId } as never);
    vi.mocked(Comision.create).mockResolvedValueOnce({ _id: comisionId1 } as never);
    const leanMock = vi.fn().mockResolvedValue(creada);
    const populateMock = vi.fn().mockReturnValue({ lean: leanMock });
    vi.mocked(Comision.findById).mockReturnValue({ populate: populateMock } as never);

    const resOk = await request(app).post("/api/comisiones").send({
      codigo: "PROG-1A",
      anio: 2026,
      cuatrimestre: 1,
      cupoMaximo: 30,
      turno: "NOCHE",
      materia: materiaId,
    });

    expect(resOk.status).toBe(201);
    expect(resOk.body.id).toBe(comisionId1);
    expect(resOk.body.codigo).toBe("PROG-1A");
  });
});
