import { Response, Router } from "express";
import autenticar, { AuthRequest } from "../middlewares/autenticar";
import Usuario from "../models/Usuario";
import manejarError from "../utils/manejarError";

const router = Router();

router.get("/", autenticar, async (req: AuthRequest, res: Response) => {
  try {
    const usuario = await Usuario.findById(req.userId).select("-password");
    if (!usuario) return res.status(404).json({ error: "Usuario no encontrado" });

    res.json({
      ...usuario.toObject(),
      dni: usuario.dni ?? "",
      carreras: [],
      inscripciones: [],
    });
  } catch (error) {
    manejarError(error, res);
  }
});

export default router;
