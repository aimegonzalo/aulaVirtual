import { Router } from "express";
import * as c from "../controllers/carreras";
import validarId from "../middlewares/validarId";

const router = Router();

router.route("/").get(c.listar).post(c.crear);

router
  .route("/:id")
  .get(validarId("id"), c.obtener)
  .delete(validarId("id"), c.eliminar);

router.post("/:id/materias", validarId("id"), c.agregarMateria);
router.delete("/:id/materias/:materiaId", validarId("id", "materiaId"), c.quitarMateria);

export default router;
