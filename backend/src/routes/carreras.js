const router = require("express").Router();
const validarId = require("../middlewares/validarId");
const c = require("../controllers/carreras");

router.route("/").get(c.listar).post(c.crear);

router
  .route("/:id")
  .get(validarId("id"), c.obtener)
  .delete(validarId("id"), c.eliminar);

router.post("/:id/materias", validarId("id"), c.agregarMateria);
router.delete("/:id/materias/:materiaId", validarId("id", "materiaId"), c.quitarMateria);

module.exports = router;