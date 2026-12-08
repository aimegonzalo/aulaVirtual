import mongoose, { Schema, Types } from "mongoose";

export interface ICarrera {
  nombre: string;
  materias: Types.ObjectId[];
}

const carreraSchema = new Schema<ICarrera>(
  {
    nombre: { type: String, required: true, unique: true, trim: true },
    materias: [{ type: Schema.Types.ObjectId, ref: "Materia" }],
  },
  { timestamps: true }
);

export default mongoose.model<ICarrera>("Carrera", carreraSchema);
