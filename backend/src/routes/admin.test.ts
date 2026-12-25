import express from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Carrera from "../models/Carrera";
import Comision from "../models/Comision";
import Usuario from "../models/Usuario";
import adminRouter from "./admin";

vi.mock("../models/Usuario", () => ({
  default: {
    find: vi.fn(),
    findById: vi.fn(),
    findByIdAndUpdate: vi.fn(),
  },
}));

vi.mock("../models/Carrera", () => ({
  default: {
    findById: vi.fn(),
  },
}));

vi.mock("../models/Comision", () => ({
  default: {
    findByIdAndUpdate: vi.fn(),
  },
}));

const app = express();
app.use(express.json());
app.use("/api/admin", adminRouter);

const userId = new mongoose.Types.ObjectId().toString();
const carreraId = new mongoose.Types.ObjectId().toString();
const comisionId = new mongoose.Types.ObjectId().toString();
const docenteId = new mongoose.Types.ObjectId().toString();

describe("Rutas /api/admin", () => {
  const originalSecret = process.env.JWT_SECRET;
  let tokenDocente = "";
  let tokenAdmin = "";

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.JWT_SECRET = "secreto-test";
    tokenDocente = jwt.sign({ id: docenteId, rol: "docente" }, "secreto-test");
    tokenAdmin = jwt.sign({ id: "admin-1", rol: "admin" }, "secreto-test");
  });

  afterEach(() => {
    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  });

  it("bloquea usuarios que no son admin (403)", async () => {
    const res = await request(app)
      .get("/api/admin/usuarios")
      .set("Authorization", `Bearer ${tokenDocente}`);
    expect(res.status).toBe(403);
  });

  it("GET /api/admin/usuarios devuelve usuarios mapeados sin password", async () => {
    const lean = vi.fn().mockResolvedValue([
      {
        _id: userId,
        nombre: "Lucía",
        apellido: "Fernández",
        email: "lucia@uni.edu",
        dni: "40123456",
        rol: "alumno",
        activo: true,
        perfilCompleto: true,
        carreras: [],
      },
    ]);
    const populate = vi.fn().mockReturnValue({ lean });
    const select = vi.fn().mockReturnValue({ populate });
    vi.mocked(Usuario.find).mockReturnValue({ select } as never);

    const res = await request(app)
      .get("/api/admin/usuarios")
      .set("Authorization", `Bearer ${tokenAdmin}`);

    expect(res.status).toBe(200);
    expect(res.body[0].id).toBe(userId);
    expect(select).toHaveBeenCalledWith("-password");
  });

  it("PATCH /api/admin/usuarios/:id valida rol, carreraId y actualiza usuario", async () => {
    const resRolMalo = await request(app)
      .patch(`/api/admin/usuarios/${userId}`)
      .set("Authorization", `Bearer ${tokenAdmin}`)
      .send({ rol: "superadmin" });
    expect(resRolMalo.status).toBe(400);

    vi.mocked(Carrera.findById).mockResolvedValueOnce(null as never);
    const resCarNoExiste = await request(app)
      .patch(`/api/admin/usuarios/${userId}`)
      .set("Authorization", `Bearer ${tokenAdmin}`)
      .send({ carreraId });
    expect(resCarNoExiste.status).toBe(404);

    vi.mocked(Carrera.findById).mockResolvedValueOnce({ _id: carreraId } as never);
    const lean = vi.fn().mockResolvedValue({
      _id: userId,
      nombre: "Lucía",
      apellido: "Fernández",
      email: "lucia@uni.edu",
      dni: "40123456",
      rol: "docente",
      activo: true,
      perfilCompleto: true,
      carreras: [{ _id: carreraId, nombre: "Sistemas", materias: [] }],
    });
    vi.mocked(Usuario.findByIdAndUpdate).mockReturnValue({
      select: vi.fn().mockReturnValue({ populate: vi.fn().mockReturnValue({ lean }) }),
    } as never);

    const resOk = await request(app)
      .patch(`/api/admin/usuarios/${userId}`)
      .set("Authorization", `Bearer ${tokenAdmin}`)
      .send({ rol: "docente", activo: true, carreraId });

    expect(resOk.status).toBe(200);
    expect(resOk.body.rol).toBe("docente");
    expect(resOk.body.carreras[0].id).toBe(carreraId);
  });

  it("PATCH /api/admin/comisiones/:id/docente valida que sea docente y asigna", async () => {
    const resIdMalo = await request(app)
      .patch(`/api/admin/comisiones/${comisionId}/docente`)
      .set("Authorization", `Bearer ${tokenAdmin}`)
      .send({ docenteId: "invalido" });
    expect(resIdMalo.status).toBe(400);

    vi.mocked(Usuario.findById).mockReturnValueOnce({
      lean: vi.fn().mockResolvedValue({ _id: userId, rol: "alumno" }),
    } as never);
    const resNoDocente = await request(app)
      .patch(`/api/admin/comisiones/${comisionId}/docente`)
      .set("Authorization", `Bearer ${tokenAdmin}`)
      .send({ docenteId: userId });
    expect(resNoDocente.status).toBe(400);

    vi.mocked(Usuario.findById).mockReturnValueOnce({
      lean: vi.fn().mockResolvedValue({ _id: docenteId, rol: "docente" }),
    } as never);
    vi.mocked(Comision.findByIdAndUpdate).mockReturnValueOnce({
      populate: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue({
          _id: comisionId,
          codigo: "PROG-1A",
          anio: 2026,
          cuatrimestre: 1,
          cupoMaximo: 30,
          turno: "NOCHE",
          materia: { _id: "mat-1", nombre: "Programación", cargaHoraria: 6 },
        }),
      }),
    } as never);

    const resOk = await request(app)
      .patch(`/api/admin/comisiones/${comisionId}/docente`)
      .set("Authorization", `Bearer ${tokenAdmin}`)
      .send({ docenteId });

    expect(resOk.status).toBe(200);
    expect(resOk.body.id).toBe(comisionId);
  });
});
