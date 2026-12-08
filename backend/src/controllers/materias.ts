import { Request, Response } from "express";
import Carrera from "../models/Carrera";
import Materia from "../models/Materia";
import manejarError from "../utils/manejarError";

export async function crear(req: Request, res: Response) {
  try {
    const { nombre, cargaHoraria } = req.body;
    const materia = await Materia.create({ nombre, cargaHoraria });
    res.status(201).json(materia);
  } catch (error) {
    manejarError(error, res);
  }
}

export async function listar(_req: Request, res: Response) {
  try {
    res.json(await Materia.find());
  } catch (error) {
    manejarError(error, res);
  }
}

export async function obtener(req: Request, res: Response) {
  try {
    const materia = await Materia.findById(req.params.id);
    if (!materia) return res.status(404).json({ error: "Materia no encontrada" });
    res.json(materia);
  } catch (error) {
    manejarError(error, res);
  }
}

export async function actualizar(req: Request, res: Response) {
  try {
    const { nombre, cargaHoraria } = req.body;
    const materia = await Materia.findByIdAndUpdate(
      req.params.id,
      { nombre, cargaHoraria },
      { new: true, runValidators: true }
    );
    if (!materia) return res.status(404).json({ error: "Materia no encontrada" });
    res.json(materia);
  } catch (error) {
    manejarError(error, res);
  }
}

export async function eliminar(req: Request, res: Response) {
  try {
    const materia = await Materia.findByIdAndDelete(req.params.id);
    if (!materia) return res.status(404).json({ error: "Materia no encontrada" });
    // la saca también de las carreras que la tenían
    await Carrera.updateMany({ materias: materia._id }, { $pull: { materias: materia._id } });
    res.status(204).send();
  } catch (error) {
    manejarError(error, res);
  }
}
