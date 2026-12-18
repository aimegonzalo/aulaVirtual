import mongoose, { Schema, Types } from "mongoose";

export type Turno = "MAÑANA" | "TARDE" | "NOCHE";

export interface IComision {
  codigo: string;
  anio: number;
  cuatrimestre: number;
  cupoMaximo: number;
  turno: Turno;
  materia: Types.ObjectId;
}

const comisionSchema = new Schema<IComision>(
  {
    codigo: { type: String, required: true, unique: true, trim: true },
    anio: { type: Number, required: true, min: 2000 },
    cuatrimestre: { type: Number, required: true, enum: [1, 2] },
    cupoMaximo: { type: Number, required: true, min: 1 },
    turno: {
      type: String,
      required: true,
      enum: ["MAÑANA", "TARDE", "NOCHE"],
    },
    materia: { type: Schema.Types.ObjectId, ref: "Materia", required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IComision>("Comision", comisionSchema);
