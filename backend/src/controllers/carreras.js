const mongoose = require("mongoose");
const Carrera = require("../models/Carrera");
const Materia = require("../models/Materia");
const manejarError = require("../utils/manejarError");

exports.crear = async (req, res) => {
  try {
    const carrera = await Carrera.create({ nombre: req.body.nombre });
    res.status(201).json(carrera);
  } catch (error) {
    manejarError(error, res);
  }
};

exports.listar = async (req, res) => {
  try {
    res.json(await Carrera.find().populate("materias"));
  } catch (error) {
    manejarError(error, res);
  }
};

exports.obtener = async (req, res) => {
  try {
    const carrera = await Carrera.findById(req.params.id).populate("materias");
    if (!carrera) return res.status(404).json({ error: "Carrera no encontrada" });
    res.json(carrera);
  } catch (error) {
    manejarError(error, res);
  }
};

exports.agregarMateria = async (req, res) => {
  try {
    const { materiaId } = req.body;
    if (!mongoose.isValidObjectId(materiaId)) {
      return res.status(400).json({ error: "materiaId inválido" });
    }
    const materia = await Materia.findById(materiaId);
    if (!materia) return res.status(404).json({ error: "Materia no encontrada" });

    const carrera = await Carrera.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { materias: materiaId } }, // no duplica si ya estaba
      { new: true }
    ).populate("materias");
    if (!carrera) return res.status(404).json({ error: "Carrera no encontrada" });
    res.json(carrera);
  } catch (error) {
    manejarError(error, res);
  }
};

exports.quitarMateria = async (req, res) => {
  try {
    const carrera = await Carrera.findByIdAndUpdate(
      req.params.id,
      { $pull: { materias: req.params.materiaId } },
      { new: true }
    ).populate("materias");
    if (!carrera) return res.status(404).json({ error: "Carrera no encontrada" });
    res.json(carrera);
  } catch (error) {
    manejarError(error, res);
  }
};

exports.eliminar = async (req, res) => {
  try {
    const carrera = await Carrera.findByIdAndDelete(req.params.id);
    if (!carrera) return res.status(404).json({ error: "Carrera no encontrada" });
    res.status(204).send();
  } catch (error) {
    manejarError(error, res);
  }
};