import { Response, Router } from "express";
import mongoose from "mongoose";
import autenticar, { AuthRequest } from "../middlewares/autenticar";
import validarId from "../middlewares/validarId";
import Comision from "../models/Comision";
import Inscripcion from "../models/Inscripcion";
import manejarError from "../utils/manejarError";
import { mapearInscripcion } from "../utils/mapearAcademico";

const router = Router();

router.get("/mias", autenticar, async (req: AuthRequest, res: Response) => {
  try {
    const inscripciones = await Inscripcion.find({ alumno: req.userId })
      .populate({ path: "comision", populate: { path: "materia" } })
      .lean();

    res.json(inscripciones.map((i) => mapearInscripcion(i as unknown as { _id: unknown })));
  } catch (error) {
    manejarError(error, res);
  }
});

router.post("/", autenticar, async (req: AuthRequest, res: Response) => {
  try {
    const { comisionId } = req.body;
    if (!mongoose.isValidObjectId(comisionId)) {
      return res.status(400).json({ error: "comisionId inválido" });
    }

    const comision = await Comision.findById(comisionId);
    if (!comision) {
      return res.status(404).json({ error: "Comisión no encontrada" });
    }

    const existente = await Inscripcion.findOne({ alumno: req.userId, comision: comisionId });
    if (existente) {
      if (existente.estado !== "BAJA") {
        return res.status(409).json({ error: "Ya estás inscripto en esta comisión" });
      }
      // Si se había dado de baja antes, verificamos cupo y reactivamos
      const inscriptosActivos = await Inscripcion.countDocuments({
        comision: comisionId,
        estado: { $ne: "BAJA" },
      });
      if (inscriptosActivos >= comision.cupoMaximo) {
        return res.status(409).json({ error: "La comisión no tiene cupo disponible" });
      }

      existente.estado = "ACTIVA";
      existente.fechaInscripcion = new Date().toISOString().slice(0, 10);
      await existente.save();

      const reactivada = await Inscripcion.findById(existente._id)
        .populate({ path: "comision", populate: { path: "materia" } })
        .lean();
      return res.status(201).json(mapearInscripcion(reactivada as unknown as { _id: unknown }));
    }

    const inscriptosActivos = await Inscripcion.countDocuments({
      comision: comisionId,
      estado: { $ne: "BAJA" },
    });
    if (inscriptosActivos >= comision.cupoMaximo) {
      return res.status(409).json({ error: "La comisión no tiene cupo disponible" });
    }

    const creada = await Inscripcion.create({
      alumno: req.userId,
      comision: comisionId,
    });

    const inscripcion = await Inscripcion.findById(creada._id)
      .populate({ path: "comision", populate: { path: "materia" } })
      .lean();
    res.status(201).json(mapearInscripcion(inscripcion as unknown as { _id: unknown }));
  } catch (error) {
    manejarError(error, res);
  }
});

router.patch("/:id/baja", autenticar, validarId("id"), async (req: AuthRequest, res: Response) => {
  try {
    const inscripcion = await Inscripcion.findOneAndUpdate(
      { _id: req.params.id, alumno: req.userId },
      { estado: "BAJA" },
      { new: true }
    )
      .populate({ path: "comision", populate: { path: "materia" } })
      .lean();

    if (!inscripcion) {
      return res.status(404).json({ error: "Inscripción no encontrada" });
    }

    res.json(mapearInscripcion(inscripcion as unknown as { _id: unknown }));
  } catch (error) {
    manejarError(error, res);
  }
});

export default router;
