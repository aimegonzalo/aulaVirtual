const router = require("express").Router();
const validarId = require("../middlewares/validarId");
const c = require("../controllers/materias");

router.route("/").get(c.listar).post(c.crear);

router
  .route("/:id")
  .get(validarId("id"), c.obtener)
  .put(validarId("id"), c.actualizar)
  .delete(validarId("id"), c.eliminar);

module.exports = router;