const mongoose = require("mongoose");

const usuarioSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    apellido: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    rol: {
      type: String,
      enum: ["alumno", "docente", "admin"],
      default: "alumno",
    },
    activo: { type: Boolean, default: true },
  },
  { timestamps: true }
);

usuarioSchema.virtual("nombreCompleto").get(function () {
  return `${this.nombre} ${this.apellido}`;
});

module.exports = mongoose.model("Usuario", usuarioSchema);