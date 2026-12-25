import { Response, Router } from "express";
import mongoose from "mongoose";
import autenticar, { AuthRequest } from "../middlewares/autenticar";
import requerirRol from "../middlewares/requerirRol";
import validarId from "../middlewares/validarId";
import Carrera from "../models/Carrera";
import Comision from "../models/Comision";
import Usuario from "../models/Usuario";
import manejarError from "../utils/manejarError";
import { mapearCarrera, mapearComision } from "../utils/mapearAcademico";

const router = Router();
const ROLES_VALIDOS = ["alumno", "docente", "admin"] as const;

router.use(autenticar, requerirRol("admin"));

router.get("/usuarios", async (_req: AuthRequest, res: Response) => {
  try {
    const usuarios = await Usuario.find()
      .select("-password")
      .populate({ path: "carreras", populate: { path: "materias" } })
      .lean();

    res.json(
      usuarios.map((u) => ({
        id: String(u._id),
        nombre: u.nombre ?? "",
        apellido: u.apellido ?? "",
        email: u.email,
        dni: u.dni ?? "",
        rol: u.rol,
        activo: u.activo,
        perfilCompleto: u.perfilCompleto,
        carreras: Array.isArray(u.carreras)
          ? (u.carreras as unknown as { _id: unknown }[]).map(mapearCarrera)
          : [],
      }))
    );
  } catch (error) {
    manejarError(error, res);
  }
});

router.patch("/usuarios/:id", validarId("id"), async (req: AuthRequest, res: Response) => {
  try {
    const { rol, activo, carreraId } = req.body;
    const update: Record<string, unknown> = {};

    if (rol !== undefined) {
      if (!ROLES_VALIDOS.includes(rol)) {
        return res.status(400).json({ error: "Rol inválido" });
      }
      update.rol = rol;
    }

    if (activo !== undefined) {
      update.activo = Boolean(activo);
    }

    const queryUpdate: Record<string, unknown> = {};
    if (Object.keys(update).length > 0) {
      queryUpdate.$set = update;
    }

    if (carreraId !== undefined && carreraId !== "") {
      if (!mongoose.isValidObjectId(carreraId)) {
        return res.status(400).json({ error: "carreraId inválido" });
      }
      const existeCarrera = await Carrera.findById(carreraId);
      if (!existeCarrera) {
        return res.status(404).json({ error: "Carrera no encontrada" });
      }
      queryUpdate.$addToSet = { carreras: carreraId };
    }

    const usuario = await Usuario.findByIdAndUpdate(String(req.params.id), queryUpdate, {
      new: true,
      runValidators: true,
    })
      .select("-password")
      .populate({ path: "carreras", populate: { path: "materias" } })
      .lean();

    if (!usuario) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    res.json({
      id: String(usuario._id),
      nombre: usuario.nombre ?? "",
      apellido: usuario.apellido ?? "",
      email: usuario.email,
      dni: usuario.dni ?? "",
      rol: usuario.rol,
      activo: usuario.activo,
      perfilCompleto: usuario.perfilCompleto,
      carreras: Array.isArray(usuario.carreras)
        ? (usuario.carreras as unknown as { _id: unknown }[]).map(mapearCarrera)
        : [],
    });
  } catch (error) {
    manejarError(error, res);
  }
});

router.patch("/comisiones/:id/docente", validarId("id"), async (req: AuthRequest, res: Response) => {
  try {
    const { docenteId } = req.body;
    if (docenteId !== null && docenteId !== "" && !mongoose.isValidObjectId(docenteId)) {
      return res.status(400).json({ error: "docenteId inválido" });
    }

    if (docenteId) {
      const docente = await Usuario.findById(docenteId).lean();
      if (!docente || docente.rol !== "docente") {
        return res.status(400).json({ error: "El usuario seleccionado no es docente" });
      }
    }

    const comision = await Comision.findByIdAndUpdate(
      String(req.params.id),
      { docente: docenteId || null },
      { new: true }
    )
      .populate("materia")
      .lean();

    if (!comision) {
      return res.status(404).json({ error: "Comisión no encontrada" });
    }

    res.json(mapearComision(comision as unknown as { _id: unknown }));
  } catch (error) {
    manejarError(error, res);
  }
});

export default router;
