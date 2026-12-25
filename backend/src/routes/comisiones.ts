import { Request, Response, Router } from "express";
import mongoose from "mongoose";
import Comision from "../models/Comision";
import Inscripcion from "../models/Inscripcion";
import Materia from "../models/Materia";
import manejarError from "../utils/manejarError";
import { mapearComision } from "../utils/mapearAcademico";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  try {
    const [comisiones, conteos] = await Promise.all([
      Comision.find().populate("materia").lean(),
      Inscripcion.aggregate<{ _id: mongoose.Types.ObjectId; total: number }>([
        { $match: { estado: { $ne: "BAJA" } } },
        { $group: { _id: "$comision", total: { $sum: 1 } } },
      ]),
    ]);

    const ocupadosPorComision = new Map(conteos.map((c) => [String(c._id), c.total]));

    res.json(
      comisiones.map((c) => {
        const ocupados = ocupadosPorComision.get(String(c._id)) ?? 0;
        const disponibles = Math.max(0, Number(c.cupoMaximo) - ocupados);
        return mapearComision(c as unknown as { _id: unknown }, disponibles);
      })
    );
  } catch (error) {
    manejarError(error, res);
  }
});

router.post("/", async (req: Request, res: Response) => {
  try {
    const { codigo, anio, cuatrimestre, cupoMaximo, turno, materia, docente } = req.body;
    if (!mongoose.isValidObjectId(materia)) {
      return res.status(400).json({ error: "materia inválida" });
    }
    if (docente && !mongoose.isValidObjectId(docente)) {
      return res.status(400).json({ error: "docente inválido" });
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
      ...(docente ? { docente } : {}),
    });
    const comision = await Comision.findById(creada._id).populate("materia").lean();
    res.status(201).json(mapearComision(comision as unknown as { _id: unknown }));
  } catch (error) {
    manejarError(error, res);
  }
});

export default router;
