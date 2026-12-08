import mongoose, { Schema } from "mongoose";

export interface IMateria {
  nombre: string;
  cargaHoraria: number;
}

const materiaSchema = new Schema<IMateria>(
  {
    nombre: { type: String, required: true, trim: true },
    cargaHoraria: { type: Number, required: true, min: 1 },
  },
  { timestamps: true }
);

export default mongoose.model<IMateria>("Materia", materiaSchema);
