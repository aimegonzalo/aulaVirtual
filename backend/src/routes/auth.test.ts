import bcrypt from "bcryptjs";
import express from "express";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Usuario from "../models/Usuario";
import authRouter from "./auth";

vi.mock("../models/Usuario", () => ({
  default: {
    create: vi.fn(),
    findOne: vi.fn(),
  },
}));

const app = express();
app.use(express.json());
app.use("/api/auth", authRouter);

describe("Rutas /api/auth", () => {
  const originalSecret = process.env.JWT_SECRET;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.JWT_SECRET = "secreto-test";
  });

  afterEach(() => {
    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  });

  it("POST /api/auth/register responde 400 si falta email o password", async () => {
    const res = await request(app).post("/api/auth/register").send({ email: "a@b.com" });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Email y contraseña requeridos" });
  });

  it("POST /api/auth/register responde 500 si JWT_SECRET no está configurado", async () => {
    delete process.env.JWT_SECRET;
    const res = await request(app)
      .post("/api/auth/register")
      .send({ email: "a@b.com", password: "123456" });

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "JWT_SECRET no configurado en el servidor" });
  });

  it("POST /api/auth/register crea usuario con password hasheado y devuelve 201 con token", async () => {
    const usuarioCreado = {
      _id: "user-1",
      toObject: () => ({
        _id: "user-1",
        email: "lucia@universidad.edu.ar",
        password: "hash-oculto",
        nombre: "Lucía",
        apellido: "Fernández",
        rol: "alumno",
      }),
    };
    vi.mocked(Usuario.create).mockResolvedValue(usuarioCreado as never);

    const res = await request(app).post("/api/auth/register").send({
      email: "lucia@universidad.edu.ar",
      password: "mipassword",
      nombre: "Lucía",
      apellido: "Fernández",
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.usuario).not.toHaveProperty("password");
    expect(res.body.usuario.email).toBe("lucia@universidad.edu.ar");
    expect(res.body.usuario.carreras).toEqual([]);
    expect(res.body.usuario.inscripciones).toEqual([]);

    const llamado = vi.mocked(Usuario.create).mock.calls[0][0] as { password: string };
    expect(llamado.password).not.toBe("mipassword");
  });

  it("POST /api/auth/login responde 401 si el usuario no existe, está inactivo o la clave no coincide", async () => {
    vi.mocked(Usuario.findOne).mockResolvedValueOnce(null as never);
    const resNoExiste = await request(app)
      .post("/api/auth/login")
      .send({ email: "no@existe.com", password: "123" });
    expect(resNoExiste.status).toBe(401);

    vi.mocked(Usuario.findOne).mockResolvedValueOnce({ activo: false } as never);
    const resInactivo = await request(app)
      .post("/api/auth/login")
      .send({ email: "inactivo@uni.edu", password: "123" });
    expect(resInactivo.status).toBe(401);

    const hash = await bcrypt.hash("clave-correcta", 10);
    vi.mocked(Usuario.findOne).mockResolvedValueOnce({
      activo: true,
      password: hash,
    } as never);
    const resMalPass = await request(app)
      .post("/api/auth/login")
      .send({ email: "lucia@uni.edu", password: "otra" });
    expect(resMalPass.status).toBe(401);
  });

  it("POST /api/auth/login devuelve 200 con token y usuario sin password cuando coincide", async () => {
    const hash = await bcrypt.hash("clave123", 10);
    vi.mocked(Usuario.findOne).mockResolvedValue({
      _id: "user-1",
      rol: "alumno",
      activo: true,
      password: hash,
      toObject: () => ({
        _id: "user-1",
        email: "lucia@uni.edu",
        password: hash,
        rol: "alumno",
        activo: true,
      }),
    } as never);

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "  LUCIA@UNI.EDU ", password: "clave123" });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.usuario).not.toHaveProperty("password");
    expect(Usuario.findOne).toHaveBeenCalledWith({ email: "lucia@uni.edu" });
  });
});
