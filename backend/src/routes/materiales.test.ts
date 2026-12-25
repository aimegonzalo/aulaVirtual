import express from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Comision from "../models/Comision";
import Material from "../models/Material";
import materialesRouter from "./materiales";

vi.mock("../models/Comision", () => ({
  default: {
    findById: vi.fn(),
  },
}));

vi.mock("../models/Material", () => ({
  default: {
    find: vi.fn(),
    create: vi.fn(),
    findById: vi.fn(),
  },
}));

const app = express();
app.use(express.json());
app.use("/api", materialesRouter);

const comisionId = new mongoose.Types.ObjectId().toString();
const materialId = new mongoose.Types.ObjectId().toString();
const docenteId = new mongoose.Types.ObjectId().toString();
const otroDocenteId = new mongoose.Types.ObjectId().toString();
const alumnoId = new mongoose.Types.ObjectId().toString();

describe("Rutas de materiales", () => {
  const originalSecret = process.env.JWT_SECRET;
  let tokenAlumno = "";
  let tokenDocente = "";
  let tokenOtroDocente = "";
  let tokenAdmin = "";

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.JWT_SECRET = "secreto-test";
    tokenAlumno = jwt.sign({ id: alumnoId, rol: "alumno" }, "secreto-test");
    tokenDocente = jwt.sign({ id: docenteId, rol: "docente" }, "secreto-test");
    tokenOtroDocente = jwt.sign({ id: otroDocenteId, rol: "docente" }, "secreto-test");
    tokenAdmin = jwt.sign({ id: "admin-1", rol: "admin" }, "secreto-test");
  });

  afterEach(() => {
    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  });

  it("GET /api/comisiones/:id/materiales requiere token (401), valida ID (400) y lista materiales (200)", async () => {
    expect((await request(app).get(`/api/comisiones/${comisionId}/materiales`)).status).toBe(401);

    const resIdMalo = await request(app)
      .get("/api/comisiones/id-malo/materiales")
      .set("Authorization", `Bearer ${tokenAlumno}`);
    expect(resIdMalo.status).toBe(400);

    const lean = vi.fn().mockResolvedValue([
      {
        _id: materialId,
        titulo: "Apunte 1",
        urlRecurso: "https://ejemplo.com/1.pdf",
        fechaPublicacion: "2026-12-20",
        tipo: "PDF",
      },
    ]);
    const sort = vi.fn().mockReturnValue({ lean });
    vi.mocked(Material.find).mockReturnValue({ sort } as never);

    const resOk = await request(app)
      .get(`/api/comisiones/${comisionId}/materiales`)
      .set("Authorization", `Bearer ${tokenAlumno}`);

    expect(resOk.status).toBe(200);
    expect(resOk.body[0].id).toBe(materialId);
    expect(resOk.body[0].descripcion).toBe("");
  });

  it("POST /api/comisiones/:id/materiales valida rol, pertenencia y crea material (201)", async () => {
    const resAlumno = await request(app)
      .post(`/api/comisiones/${comisionId}/materiales`)
      .set("Authorization", `Bearer ${tokenAlumno}`)
      .send({ titulo: "X" });
    expect(resAlumno.status).toBe(403);

    vi.mocked(Comision.findById).mockReturnValueOnce({
      lean: vi.fn().mockResolvedValue(null),
    } as never);
    const resNoExiste = await request(app)
      .post(`/api/comisiones/${comisionId}/materiales`)
      .set("Authorization", `Bearer ${tokenDocente}`)
      .send({ titulo: "X" });
    expect(resNoExiste.status).toBe(404);

    vi.mocked(Comision.findById).mockReturnValueOnce({
      lean: vi.fn().mockResolvedValue({ _id: comisionId, docente: docenteId }),
    } as never);
    const resAjeno = await request(app)
      .post(`/api/comisiones/${comisionId}/materiales`)
      .set("Authorization", `Bearer ${tokenOtroDocente}`)
      .send({ titulo: "X" });
    expect(resAjeno.status).toBe(403);

    vi.mocked(Comision.findById).mockReturnValueOnce({
      lean: vi.fn().mockResolvedValue({ _id: comisionId, docente: docenteId }),
    } as never);
    vi.mocked(Material.create).mockResolvedValueOnce({
      toObject: () => ({
        _id: materialId,
        titulo: "Clase 1",
        descripcion: "Intro",
        urlRecurso: "https://ejemplo.com/video",
        fechaPublicacion: "2026-12-20",
        tipo: "VIDEO",
      }),
    } as never);

    const resOk = await request(app)
      .post(`/api/comisiones/${comisionId}/materiales`)
      .set("Authorization", `Bearer ${tokenDocente}`)
      .send({
        titulo: "Clase 1",
        descripcion: "Intro",
        urlRecurso: "https://ejemplo.com/video",
        tipo: "VIDEO",
      });

    expect(resOk.status).toBe(201);
    expect(resOk.body.id).toBe(materialId);
    expect(resOk.body.tipo).toBe("VIDEO");
  });

  it("DELETE /api/materiales/:id valida permisos, existencia y elimina (204)", async () => {
    vi.mocked(Material.findById).mockReturnValueOnce({
      populate: vi.fn().mockResolvedValue(null),
    } as never);
    const resNoExiste = await request(app)
      .delete(`/api/materiales/${materialId}`)
      .set("Authorization", `Bearer ${tokenAdmin}`);
    expect(resNoExiste.status).toBe(404);

    vi.mocked(Material.findById).mockReturnValueOnce({
      populate: vi.fn().mockResolvedValue({ comision: { docente: docenteId } }),
    } as never);
    const resAjeno = await request(app)
      .delete(`/api/materiales/${materialId}`)
      .set("Authorization", `Bearer ${tokenOtroDocente}`);
    expect(resAjeno.status).toBe(403);

    const deleteOne = vi.fn().mockResolvedValue(undefined);
    vi.mocked(Material.findById).mockReturnValueOnce({
      populate: vi.fn().mockResolvedValue({ comision: { docente: docenteId }, deleteOne }),
    } as never);
    const resOk = await request(app)
      .delete(`/api/materiales/${materialId}`)
      .set("Authorization", `Bearer ${tokenDocente}`);

    expect(resOk.status).toBe(204);
    expect(deleteOne).toHaveBeenCalledTimes(1);
  });
});
