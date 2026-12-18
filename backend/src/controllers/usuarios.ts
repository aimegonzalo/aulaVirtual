import bcrypt from "bcryptjs";
import { Request, Response } from "express";
import mongoose from "mongoose";
import { AuthRequest } from "../middlewares/autenticar";
import Carrera from "../models/Carrera";
import Usuario from "../models/Usuario";
import manejarError from "../utils/manejarError";

export async function obtenerMe(req: AuthRequest, res: Response) {
  try {
    const usuario = await Usuario.findById(req.userId).select("-password");
    if (!usuario) return res.status(404).json({ error: "Usuario no encontrado" });
    res.json(usuario);
  } catch (error) {
    manejarError(error, res);
  }
}

export async function actualizarMe(req: AuthRequest, res: Response) {
  try {
    const nombre = typeof req.body.nombre === "string" ? req.body.nombre.trim() : "";
    const apellido = typeof req.body.apellido === "string" ? req.body.apellido.trim() : "";
    const dni = typeof req.body.dni === "string" ? req.body.dni.trim() : "";

    if (!nombre || !apellido || !dni) {
      return res.status(400).json({ error: "Nombre, apellido y DNI son obligatorios" });
    }

    const usuario = await Usuario.findByIdAndUpdate(
      req.userId,
      { nombre, apellido, dni, perfilCompleto: true },
      { new: true, runValidators: true }
    ).select("-password");

    if (!usuario) return res.status(404).json({ error: "Usuario no encontrado" });
    res.json(usuario);
  } catch (error) {
    manejarError(error, res);
  }
}

export async function agregarMiCarrera(req: AuthRequest, res: Response) {
  try {
    const { carreraId } = req.body;
    if (!mongoose.isValidObjectId(carreraId)) {
      return res.status(400).json({ error: "carreraId inválido" });
    }

    const carrera = await Carrera.findById(carreraId);
    if (!carrera) {
      return res.status(404).json({ error: "Carrera no encontrada" });
    }

    const usuario = await Usuario.findByIdAndUpdate(
      req.userId,
      { $addToSet: { carreras: carreraId } },
      { new: true }
    )
      .select("-password")
      .populate({ path: "carreras", populate: { path: "materias" } });

    if (!usuario) return res.status(404).json({ error: "Usuario no encontrado" });
    res.json(usuario);
  } catch (error) {
    manejarError(error, res);
  }
}

export async function crear(req: Request, res: Response) {
  try {
    const { nombre, apellido, email, password, rol } = req.body;
    const passwordHash = await bcrypt.hash(String(password), 10);
    const usuario = await Usuario.create({ nombre, apellido, email, password: passwordHash, rol });
    const { password: _password, ...usuarioSinPassword } = usuario.toObject();
    res.status(201).json(usuarioSinPassword);
  } catch (error) {
    manejarError(error, res);
  }
}

export async function listar(_req: Request, res: Response) {
  try {
    res.json(await Usuario.find().select("-password"));
  } catch (error) {
    manejarError(error, res);
  }
}

export async function obtener(req: Request, res: Response) {
  try {
    const usuario = await Usuario.findById(req.params.id).select("-password");
    if (!usuario) return res.status(404).json({ error: "Usuario no encontrado" });
    res.json(usuario);
  } catch (error) {
    manejarError(error, res);
  }
}

export async function actualizar(req: Request, res: Response) {
  try {
    const { nombre, apellido, rol, activo } = req.body;
    const usuario = await Usuario.findByIdAndUpdate(
      req.params.id,
      { nombre, apellido, rol, activo },
      { new: true, runValidators: true }
    ).select("-password");

    if (!usuario) return res.status(404).json({ error: "Usuario no encontrado" });
    res.json(usuario);
  } catch (error) {
    manejarError(error, res);
  }
}

export async function eliminar(req: Request, res: Response) {
  try {
    const usuario = await Usuario.findByIdAndDelete(req.params.id);
    if (!usuario) return res.status(404).json({ error: "Usuario no encontrado" });
    res.status(204).send();
  } catch (error) {
    manejarError(error, res);
  }
}
