import express from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Comision from "../models/Comision";
import Inscripcion from "../models/Inscripcion";
import docenteRouter from "./docente";

vi.mock("../models/Comision", () => ({
  default: {
    find: vi.fn(),
    findById: vi.fn(),
  },
}));

vi.mock("../models/Inscripcion", () => ({
  default: {
    aggregate: vi.fn(),
    find: vi.fn(),
    findById: vi.fn(),
  },
}));

const app = express();
app.use(express.json());
app.use("/api/docente", docenteRouter);

const docenteId = new mongoose.Types.ObjectId().toString();
const otroDocenteId = new mongoose.Types.ObjectId().toString();
const comisionId = new mongoose.Types.ObjectId().toString();
const inscripcionId = new mongoose.Types.ObjectId().toString();

describe("Rutas /api/docente", () => {
  const originalSecret = process.env.JWT_SECRET;
  let tokenAlumno = "";
  let tokenDocente = "";
  let tokenOtroDocente = "";
  let tokenAdmin = "";

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.JWT_SECRET = "secreto-test";
    tokenAlumno = jwt.sign({ id: "alu-1", rol: "alumno" }, "secreto-test");
    tokenDocente = jwt.sign({ id: docenteId, rol: "docente" }, "secreto-test");
    tokenOtroDocente = jwt.sign({ id: otroDocenteId, rol: "docente" }, "secreto-test");
    tokenAdmin = jwt.sign({ id: "adm-1", rol: "admin" }, "secreto-test");
  });

  afterEach(() => {
    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  });

  it("bloquea usuarios con rol alumno (403)", async () => {
    const res = await request(app)
      .get("/api/docente/comisiones")
      .set("Authorization", `Bearer ${tokenAlumno}`);
    expect(res.status).toBe(403);
  });

  it("GET /api/docente/comisiones filtra por docente o lista todas para admin", async () => {
    const lean = vi.fn().mockResolvedValue([
      {
        _id: comisionId,
        codigo: "PROG-1A",
        anio: 2026,
        cuatrimestre: 1,
        cupoMaximo: 30,
        turno: "NOCHE",
        materia: { _id: "mat-1", nombre: "Programación", cargaHoraria: 6 },
      },
    ]);
    vi.mocked(Comision.find).mockReturnValue({
      populate: vi.fn().mockReturnValue({ lean }),
    } as never);
    vi.mocked(Inscripcion.aggregate).mockResolvedValue([{ _id: comisionId, total: 4 }] as never);

    const resDocente = await request(app)
      .get("/api/docente/comisiones")
      .set("Authorization", `Bearer ${tokenDocente}`);
    expect(resDocente.status).toBe(200);
    expect(resDocente.body[0].cuposDisponibles).toBe(26);
    expect(Comision.find).toHaveBeenCalledWith({ docente: docenteId });

    await request(app).get("/api/docente/comisiones").set("Authorization", `Bearer ${tokenAdmin}`);
    expect(Comision.find).toHaveBeenLastCalledWith({});
  });

  it("GET /api/docente/comisiones/:id/inscripciones valida pertenencia y devuelve alumnos", async () => {
    vi.mocked(Comision.findById).mockReturnValueOnce({
      lean: vi.fn().mockResolvedValue({ _id: comisionId, docente: docenteId }),
    } as never);
    const resAjeno = await request(app)
      .get(`/api/docente/comisiones/${comisionId}/inscripciones`)
      .set("Authorization", `Bearer ${tokenOtroDocente}`);
    expect(resAjeno.status).toBe(403);

    vi.mocked(Comision.findById).mockReturnValueOnce({
      lean: vi.fn().mockResolvedValue({ _id: comisionId, docente: docenteId }),
    } as never);
    vi.mocked(Inscripcion.find).mockReturnValueOnce({
      populate: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue([
          {
            _id: inscripcionId,
            fechaInscripcion: "2026-03-01",
            notaFinal: 8,
            estado: "APROBADA",
            alumno: { _id: "alu-1", nombre: "Lucía", apellido: "Fernández", email: "l@u.edu", dni: "40123456" },
          },
        ]),
      }),
    } as never);

    const resOk = await request(app)
      .get(`/api/docente/comisiones/${comisionId}/inscripciones`)
      .set("Authorization", `Bearer ${tokenDocente}`);

    expect(resOk.status).toBe(200);
    expect(resOk.body[0].id).toBe(inscripcionId);
    expect(resOk.body[0].alumno.nombre).toBe("Lucía");
  });

  it("PATCH /api/docente/inscripciones/:id/calificar valida estado, rango 1..10, pertenencia y guarda", async () => {
    const resEstadoMalo = await request(app)
      .patch(`/api/docente/inscripciones/${inscripcionId}/calificar`)
      .set("Authorization", `Bearer ${tokenDocente}`)
      .send({ notaFinal: 8, estado: "BAJA" });
    expect(resEstadoMalo.status).toBe(400);

    const resNotaMala = await request(app)
      .patch(`/api/docente/inscripciones/${inscripcionId}/calificar`)
      .set("Authorization", `Bearer ${tokenDocente}`)
      .send({ notaFinal: 11, estado: "APROBADA" });
    expect(resNotaMala.status).toBe(400);

    vi.mocked(Inscripcion.findById).mockReturnValueOnce({
      populate: vi.fn().mockResolvedValue({ comision: { docente: docenteId } }),
    } as never);
    const resAjeno = await request(app)
      .patch(`/api/docente/inscripciones/${inscripcionId}/calificar`)
      .set("Authorization", `Bearer ${tokenOtroDocente}`)
      .send({ notaFinal: 8, estado: "APROBADA" });
    expect(resAjeno.status).toBe(403);

    const save = vi.fn().mockResolvedValue(undefined);
    const doc = { _id: inscripcionId, notaFinal: null, estado: "ACTIVA", comision: { docente: docenteId }, save };
    vi.mocked(Inscripcion.findById)
      .mockReturnValueOnce({ populate: vi.fn().mockResolvedValue(doc) } as never)
      .mockReturnValueOnce({
        populate: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue({
            _id: inscripcionId,
            fechaInscripcion: "2026-03-01",
            notaFinal: 9,
            estado: "APROBADA",
            alumno: { _id: "alu-1", nombre: "Lucía", apellido: "Fernández", email: "l@u.edu", dni: "40123456" },
          }),
        }),
      } as never);

    const resOk = await request(app)
      .patch(`/api/docente/inscripciones/${inscripcionId}/calificar`)
      .set("Authorization", `Bearer ${tokenDocente}`)
      .send({ notaFinal: 9, estado: "APROBADA" });

    expect(resOk.status).toBe(200);
    expect(doc.notaFinal).toBe(9);
    expect(doc.estado).toBe("APROBADA");
    expect(save).toHaveBeenCalledTimes(1);
  });
});
