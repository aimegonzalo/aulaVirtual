const mongoose = require("mongoose");

const materiaSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    cargaHoraria: { type: Number, required: true, min: 1 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Materia", materiaSchema);