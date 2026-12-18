import mongoose, { Schema, Types } from "mongoose";

export interface IUsuario {
  nombre?: string;
  apellido?: string;
  dni?: string;
  email: string;
  password: string;
  rol: "alumno" | "docente" | "admin";
  activo: boolean;
  perfilCompleto: boolean;
  carreras: Types.ObjectId[];
}

const usuarioSchema = new Schema<IUsuario>(
  {
    nombre: { type: String, trim: true, default: "" },
    apellido: { type: String, trim: true, default: "" },
    dni: { type: String, trim: true, default: "" },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    rol: {
      type: String,
      enum: ["alumno", "docente", "admin"],
      default: "alumno",
    },
    activo: { type: Boolean, default: true },
    perfilCompleto: { type: Boolean, default: false },
    carreras: [{ type: Schema.Types.ObjectId, ref: "Carrera" }],
  },
  { timestamps: true }
);

usuarioSchema.virtual("nombreCompleto").get(function () {
  return `${this.nombre} ${this.apellido}`;
});

export default mongoose.model<IUsuario>("Usuario", usuarioSchema);
