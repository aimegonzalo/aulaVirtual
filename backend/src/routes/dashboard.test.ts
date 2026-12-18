import express from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Inscripcion from "../models/Inscripcion";
import Usuario from "../models/Usuario";
import dashboardRouter from "./dashboard";

vi.mock("../models/Usuario", () => ({
  default: {
    findById: vi.fn(),
  },
}));

vi.mock("../models/Inscripcion", () => ({
  default: {
    find: vi.fn(),
  },
}));

const app = express();
app.use(express.json());
app.use("/api/dashboard", dashboardRouter);

const userId = new mongoose.Types.ObjectId().toString();

describe("Ruta /api/dashboard", () => {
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

  it("GET /api/dashboard requiere autenticación (401)", async () => {
    const res = await request(app).get("/api/dashboard");
    expect(res.status).toBe(401);
  });

  it("GET /api/dashboard responde 404 si el usuario no existe", async () => {
    const leanMock = vi.fn().mockResolvedValue(null);
    const populateMock = vi.fn().mockReturnValue({ lean: leanMock });
    const selectMock = vi.fn().mockReturnValue({ populate: populateMock });
    vi.mocked(Usuario.findById).mockReturnValue({ select: selectMock } as never);

    const res = await request(app)
      .get("/api/dashboard")
      .set("Authorization", `Bearer ${tokenValido}`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Usuario no encontrado" });
  });

  it("GET /api/dashboard devuelve perfil, carreras e inscripciones mapeadas", async () => {
    const usuarioDb = {
      _id: userId,
      nombre: "Lucía",
      apellido: "Fernández",
      email: "lucia@uni.edu",
      activo: true,
      dni: "40123456",
      perfilCompleto: true,
      carreras: [
        {
          _id: "car-1",
          nombre: "Analista de Sistemas",
          materias: [{ _id: "mat-1", nombre: "Programación", cargaHoraria: 6 }],
        },
      ],
    };

    const inscripcionesDb = [
      {
        _id: "ins-1",
        fechaInscripcion: "2026-03-01",
        notaFinal: null,
        estado: "ACTIVA",
        comision: {
          _id: "com-1",
          codigo: "PROG-1A",
          anio: 2026,
          cuatrimestre: 1,
          cupoMaximo: 30,
          turno: "NOCHE",
          materia: { _id: "mat-1", nombre: "Programación", cargaHoraria: 6 },
        },
      },
    ];

    const leanUsuario = vi.fn().mockResolvedValue(usuarioDb);
    const populateUsuario = vi.fn().mockReturnValue({ lean: leanUsuario });
    const selectUsuario = vi.fn().mockReturnValue({ populate: populateUsuario });
    vi.mocked(Usuario.findById).mockReturnValue({ select: selectUsuario } as never);

    const leanInscripciones = vi.fn().mockResolvedValue(inscripcionesDb);
    const populateInscripciones = vi.fn().mockReturnValue({ lean: leanInscripciones });
    vi.mocked(Inscripcion.find).mockReturnValue({ populate: populateInscripciones } as never);

    const res = await request(app)
      .get("/api/dashboard")
      .set("Authorization", `Bearer ${tokenValido}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(userId);
    expect(res.body.carreras[0].id).toBe("car-1");
    expect(res.body.inscripciones[0].id).toBe("ins-1");
    expect(res.body.inscripciones[0].comision.codigo).toBe("PROG-1A");
  });
});
