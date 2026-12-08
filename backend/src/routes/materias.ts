import { Router } from "express";
import * as c from "../controllers/materias";
import validarId from "../middlewares/validarId";

const router = Router();

router.route("/").get(c.listar).post(c.crear);

router
  .route("/:id")
  .get(validarId("id"), c.obtener)
  .put(validarId("id"), c.actualizar)
  .delete(validarId("id"), c.eliminar);

export default router;
