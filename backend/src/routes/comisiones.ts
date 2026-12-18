import { Request, Response, Router } from "express";
import mongoose from "mongoose";
import Comision from "../models/Comision";
import Materia from "../models/Materia";
import manejarError from "../utils/manejarError";
import { mapearComision } from "../utils/mapearAcademico";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  try {
    const comisiones = await Comision.find().populate("materia").lean();
    res.json(comisiones.map((c) => mapearComision(c as unknown as { _id: unknown })));
  } catch (error) {
    manejarError(error, res);
  }
});

router.post("/", async (req: Request, res: Response) => {
  try {
    const { codigo, anio, cuatrimestre, cupoMaximo, turno, materia } = req.body;
    if (!mongoose.isValidObjectId(materia)) {
      return res.status(400).json({ error: "materia inválida" });
    }
    const existeMateria = await Materia.findById(materia);
    if (!existeMateria) {
      return res.status(404).json({ error: "Materia no encontrada" });
    }

    const creada = await Comision.create({
      codigo,
      anio,
      cuatrimestre,
      cupoMaximo,
      turno,
      materia,
    });
    const comision = await Comision.findById(creada._id).populate("materia").lean();
    res.status(201).json(mapearComision(comision as unknown as { _id: unknown }));
  } catch (error) {
    manejarError(error, res);
  }
});

export default router;
