const Materia = require("../models/Materia");
const Carrera = require("../models/Carrera");
const manejarError = require("../utils/manejarError");

exports.crear = async (req, res) => {
  try {
    const { nombre, cargaHoraria } = req.body;
    const materia = await Materia.create({ nombre, cargaHoraria });
    res.status(201).json(materia);
  } catch (error) {
    manejarError(error, res);
  }
};

exports.listar = async (req, res) => {
  try {
    res.json(await Materia.find());
  } catch (error) {
    manejarError(error, res);
  }
};

exports.obtener = async (req, res) => {
  try {
    const materia = await Materia.findById(req.params.id);
    if (!materia) return res.status(404).json({ error: "Materia no encontrada" });
    res.json(materia);
  } catch (error) {
    manejarError(error, res);
  }
};

exports.actualizar = async (req, res) => {
  try {
    const { nombre, cargaHoraria } = req.body;
    const materia = await Materia.findByIdAndUpdate(
      req.params.id,
      { nombre, cargaHoraria },
      { new: true, runValidators: true }
    );
    if (!materia) return res.status(404).json({ error: "Materia no encontrada" });
    res.json(materia);
  } catch (error) {
    manejarError(error, res);
  }
};

exports.eliminar = async (req, res) => {
  try {
    const materia = await Materia.findByIdAndDelete(req.params.id);
    if (!materia) return res.status(404).json({ error: "Materia no encontrada" });
    // la saca también de las carreras que la tenían
    await Carrera.updateMany({ materias: materia._id }, { $pull: { materias: materia._id } });
    res.status(204).send();
  } catch (error) {
    manejarError(error, res);
  }
};