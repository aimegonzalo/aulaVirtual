import { Response, Router } from "express";
import autenticar, { AuthRequest } from "../middlewares/autenticar";
import requerirRol from "../middlewares/requerirRol";
import validarId from "../middlewares/validarId";
import Comision from "../models/Comision";
import Material from "../models/Material";
import manejarError from "../utils/manejarError";

const router = Router();

function mapearMaterial(m: {
  _id: unknown;
  titulo: string;
  descripcion?: string;
  urlRecurso: string;
  fechaPublicacion: string;
  tipo: string;
}) {
  return {
    id: String(m._id),
    titulo: m.titulo,
    descripcion: m.descripcion ?? "",
    urlRecurso: m.urlRecurso,
    fechaPublicacion: m.fechaPublicacion,
    tipo: m.tipo,
  };
}

router.get(
  "/comisiones/:id/materiales",
  autenticar,
  validarId("id"),
  async (req: AuthRequest, res: Response) => {
    try {
      const materiales = await Material.find({ comision: String(req.params.id) })
        .sort({ createdAt: -1 })
        .lean();

      res.json(materiales.map(mapearMaterial));
    } catch (error) {
      manejarError(error, res);
    }
  }
);

router.post(
  "/comisiones/:id/materiales",
  autenticar,
  requerirRol("docente", "admin"),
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

      const { titulo, descripcion, urlRecurso, tipo } = req.body;
      const creado = await Material.create({
        titulo,
        descripcion,
        urlRecurso,
        tipo,
        comision: String(req.params.id),
      });

      res.status(201).json(mapearMaterial(creado.toObject()));
    } catch (error) {
      manejarError(error, res);
    }
  }
);

router.delete(
  "/materiales/:id",
  autenticar,
  requerirRol("docente", "admin"),
  validarId("id"),
  async (req: AuthRequest, res: Response) => {
    try {
      const material = await Material.findById(req.params.id).populate("comision");
      if (!material) {
        return res.status(404).json({ error: "Material no encontrado" });
      }

      const comision = material.comision as unknown as { docente?: unknown };
      if (req.userRol !== "admin" && String(comision?.docente) !== String(req.userId)) {
        return res.status(403).json({ error: "No tenés permiso para eliminar este material" });
      }

      await material.deleteOne();
      res.status(204).send();
    } catch (error) {
      manejarError(error, res);
    }
  }
);

export default router;
