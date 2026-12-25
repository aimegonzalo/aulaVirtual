import { Response, Router } from "express";
import mongoose from "mongoose";
import autenticar, { AuthRequest } from "../middlewares/autenticar";
import requerirRol from "../middlewares/requerirRol";
import validarId from "../middlewares/validarId";
import Comision from "../models/Comision";
import Inscripcion from "../models/Inscripcion";
import manejarError from "../utils/manejarError";
import { mapearComision } from "../utils/mapearAcademico";

const router = Router();
const ESTADOS_CALIFICACION = ["ACTIVA", "REGULAR", "APROBADA", "LIBRE"] as const;

router.use(autenticar, requerirRol("docente", "admin"));

router.get("/comisiones", async (req: AuthRequest, res: Response) => {
  try {
    const filtro = req.userRol === "admin" ? {} : { docente: req.userId };
    const [comisiones, conteos] = await Promise.all([
      Comision.find(filtro).populate("materia").lean(),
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

router.get(
  "/comisiones/:id/inscripciones",
  validarId("id"),
  async (req: AuthRequest, res: Response) => {
    try {
      const comision = await Comision.findById(req.params.id).lean();
      if (!comision) {
        return res.status(404).json({ error: "Comisión no encontrada" });
      }
      if (req.userRol !== "admin" && String(comision.docente) !== String(req.userId)) {
        return res.status(403).json({ error: "No tenés acceso a esta comisión" });
      }

      const inscripciones = await Inscripcion.find({
        comision: req.params.id,
        estado: { $ne: "BAJA" },
      })
        .populate("alumno", "nombre apellido email dni")
        .lean();

      res.json(
        inscripciones.map((i) => {
          const alumno = i.alumno as unknown as {
            _id: unknown;
            nombre?: string;
            apellido?: string;
            email?: string;
            dni?: string;
          };
          return {
            id: String(i._id),
            fechaInscripcion: i.fechaInscripcion,
            notaFinal: i.notaFinal ?? null,
            estado: i.estado,
            alumno: {
              id: String(alumno?._id ?? ""),
              nombre: alumno?.nombre ?? "",
              apellido: alumno?.apellido ?? "",
              email: alumno?.email ?? "",
              dni: alumno?.dni ?? "",
            },
          };
        })
      );
    } catch (error) {
      manejarError(error, res);
    }
  }
);

router.patch(
  "/inscripciones/:id/calificar",
  validarId("id"),
  async (req: AuthRequest, res: Response) => {
    try {
      const { notaFinal, estado } = req.body;

      if (!ESTADOS_CALIFICACION.includes(estado)) {
        return res.status(400).json({ error: "Estado de calificación inválido" });
      }

      const notaNormalizada =
        notaFinal === null || notaFinal === undefined || notaFinal === ""
          ? null
          : Number(notaFinal);

      if (
        notaNormalizada !== null &&
        (Number.isNaN(notaNormalizada) || notaNormalizada < 1 || notaNormalizada > 10)
      ) {
        return res.status(400).json({ error: "La nota final debe estar entre 1 y 10" });
      }

      const inscripcion = await Inscripcion.findById(req.params.id).populate("comision");
      if (!inscripcion) {
        return res.status(404).json({ error: "Inscripción no encontrada" });
      }

      const comision = inscripcion.comision as unknown as { docente?: unknown };
      if (req.userRol !== "admin" && String(comision?.docente) !== String(req.userId)) {
        return res.status(403).json({ error: "No tenés acceso a esta inscripción" });
      }

      inscripcion.notaFinal = notaNormalizada;
      inscripcion.estado = estado;
      await inscripcion.save();

      const actualizada = await Inscripcion.findById(inscripcion._id)
        .populate("alumno", "nombre apellido email dni")
        .lean();

      const alumno = actualizada?.alumno as unknown as {
        _id: unknown;
        nombre?: string;
        apellido?: string;
        email?: string;
        dni?: string;
      };

      res.json({
        id: String(actualizada?._id),
        fechaInscripcion: actualizada?.fechaInscripcion,
        notaFinal: actualizada?.notaFinal ?? null,
        estado: actualizada?.estado,
        alumno: {
          id: String(alumno?._id ?? ""),
          nombre: alumno?.nombre ?? "",
          apellido: alumno?.apellido ?? "",
          email: alumno?.email ?? "",
          dni: alumno?.dni ?? "",
        },
      });
    } catch (error) {
      manejarError(error, res);
    }
  }
);

export default router;
