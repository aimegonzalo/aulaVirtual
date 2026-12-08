import { Request, Response } from "express";
import mongoose from "mongoose";
import Carrera from "../models/Carrera";
import Materia from "../models/Materia";
import manejarError from "../utils/manejarError";

export async function crear(req: Request, res: Response) {
  try {
    const carrera = await Carrera.create({ nombre: req.body.nombre });
    res.status(201).json(carrera);
  } catch (error) {
    manejarError(error, res);
  }
}

export async function listar(_req: Request, res: Response) {
  try {
    res.json(await Carrera.find().populate("materias"));
  } catch (error) {
    manejarError(error, res);
  }
}

export async function obtener(req: Request, res: Response) {
  try {
    const carrera = await Carrera.findById(req.params.id).populate("materias");
    if (!carrera) return res.status(404).json({ error: "Carrera no encontrada" });
    res.json(carrera);
  } catch (error) {
    manejarError(error, res);
  }
}

export async function agregarMateria(req: Request, res: Response) {
  try {
    const { materiaId } = req.body;
    if (!mongoose.isValidObjectId(materiaId)) {
      return res.status(400).json({ error: "materiaId inválido" });
    }
    const materia = await Materia.findById(materiaId);
    if (!materia) return res.status(404).json({ error: "Materia no encontrada" });

    const carrera = await Carrera.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { materias: materiaId } }, // no duplica si ya estaba
      { new: true }
    ).populate("materias");
    if (!carrera) return res.status(404).json({ error: "Carrera no encontrada" });
    res.json(carrera);
  } catch (error) {
    manejarError(error, res);
  }
}

export async function quitarMateria(req: Request, res: Response) {
  try {
    const carrera = await Carrera.findByIdAndUpdate(
      req.params.id,
      { $pull: { materias: req.params.materiaId } },
      { new: true }
    ).populate("materias");
    if (!carrera) return res.status(404).json({ error: "Carrera no encontrada" });
    res.json(carrera);
  } catch (error) {
    manejarError(error, res);
  }
}

export async function eliminar(req: Request, res: Response) {
  try {
    const carrera = await Carrera.findByIdAndDelete(req.params.id);
    if (!carrera) return res.status(404).json({ error: "Carrera no encontrada" });
    res.status(204).send();
  } catch (error) {
    manejarError(error, res);
  }
}
