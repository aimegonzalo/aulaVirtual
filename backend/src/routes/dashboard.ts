import { Response, Router } from "express";
import autenticar, { AuthRequest } from "../middlewares/autenticar";
import Inscripcion from "../models/Inscripcion";
import Usuario from "../models/Usuario";
import manejarError from "../utils/manejarError";
import { mapearCarrera, mapearInscripcion } from "../utils/mapearAcademico";

const router = Router();

router.get("/", autenticar, async (req: AuthRequest, res: Response) => {
  try {
    const usuario = await Usuario.findById(req.userId)
      .select("-password")
      .populate({ path: "carreras", populate: { path: "materias" } })
      .lean();

    if (!usuario) return res.status(404).json({ error: "Usuario no encontrado" });

    const inscripciones = await Inscripcion.find({ alumno: req.userId })
      .populate({ path: "comision", populate: { path: "materia" } })
      .lean();

    const carreras = Array.isArray(usuario.carreras)
      ? (usuario.carreras as unknown as { _id: unknown }[]).map(mapearCarrera)
      : [];

    res.json({
      id: String(usuario._id),
      nombre: usuario.nombre ?? "",
      apellido: usuario.apellido ?? "",
      email: usuario.email,
      activo: usuario.activo,
      dni: usuario.dni ?? "",
      perfilCompleto: usuario.perfilCompleto,
      carreras,
      inscripciones: inscripciones.map((i) => mapearInscripcion(i as unknown as { _id: unknown })),
    });
  } catch (error) {
    manejarError(error, res);
  }
});

export default router;
