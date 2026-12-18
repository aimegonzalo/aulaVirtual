import { Router } from "express";
import * as c from "../controllers/usuarios";
import autenticar from "../middlewares/autenticar";
import validarId from "../middlewares/validarId";

const router = Router();

// Va antes de "/:id" para que Express no interprete "me" como un id
router.get("/me", autenticar, c.obtenerMe);
router.put("/me", autenticar, c.actualizarMe);
router.post("/me/carreras", autenticar, c.agregarMiCarrera);

router.route("/").get(c.listar).post(c.crear);

router
  .route("/:id")
  .get(validarId("id"), c.obtener)
  .put(validarId("id"), c.actualizar)
  .delete(validarId("id"), c.eliminar);

export default router;
