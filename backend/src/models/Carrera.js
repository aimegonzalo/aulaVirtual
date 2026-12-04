const mongoose = require("mongoose");

const carreraSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, unique: true, trim: true },
    materias: [{ type: mongoose.Schema.Types.ObjectId, ref: "Materia" }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Carrera", carreraSchema);