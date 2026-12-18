import bcrypt from "bcryptjs";
import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import Usuario from "../models/Usuario";
import manejarError from "../utils/manejarError";

export async function register(req: Request, res: Response) {
  try {
    const { email, password, nombre, apellido } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email y contraseña requeridos" });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ error: "JWT_SECRET no configurado en el servidor" });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const usuario = await Usuario.create({
      email,
      password: passwordHash,
      nombre,
      apellido,
      rol: "alumno",
    });

    const token = jwt.sign({ id: usuario._id, rol: usuario.rol }, secret, { expiresIn: "2h" });
    const { password: _password, ...usuarioSinPassword } = usuario.toObject();

    res.status(201).json({
      token,
      usuario: {
        ...usuarioSinPassword,
        dni: usuarioSinPassword.dni ?? "",
        carreras: [],
        inscripciones: [],
      },
    });
  } catch (error) {
    manejarError(error, res);
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email y contraseña requeridos" });
    }

    const usuario = await Usuario.findOne({ email: String(email).trim().toLowerCase() });
    if (!usuario || !usuario.activo) {
      return res.status(401).json({ error: "Email o contraseña incorrectos" });
    }

    const coincide = await bcrypt.compare(String(password), usuario.password);
    if (!coincide) {
      return res.status(401).json({ error: "Email o contraseña incorrectos" });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ error: "JWT_SECRET no configurado en el servidor" });
    }

    const token = jwt.sign({ id: usuario._id, rol: usuario.rol }, secret, { expiresIn: "2h" });
    const { password: _password, ...usuarioSinPassword } = usuario.toObject();

    res.json({
      token,
      usuario: {
        ...usuarioSinPassword,
        dni: usuarioSinPassword.dni ?? "",
        carreras: [],
        inscripciones: [],
      },
    });
  } catch (error) {
    manejarError(error, res);
  }
}
