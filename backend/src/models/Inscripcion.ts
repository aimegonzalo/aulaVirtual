import mongoose, { Schema, Types } from "mongoose";

export type EstadoInscripcion = "ACTIVA" | "REGULAR" | "APROBADA" | "LIBRE" | "BAJA";

export interface IInscripcion {
  alumno: Types.ObjectId;
  comision: Types.ObjectId;
  fechaInscripcion: string;
  notaFinal: number | null;
  estado: EstadoInscripcion;
}

const inscripcionSchema = new Schema<IInscripcion>(
  {
    alumno: { type: Schema.Types.ObjectId, ref: "Usuario", required: true },
    comision: { type: Schema.Types.ObjectId, ref: "Comision", required: true },
    fechaInscripcion: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
    },
    notaFinal: { type: Number, default: null, min: 1, max: 10 },
    estado: {
      type: String,
      enum: ["ACTIVA", "REGULAR", "APROBADA", "LIBRE", "BAJA"],
      default: "ACTIVA",
    },
  },
  { timestamps: true }
);

inscripcionSchema.index({ alumno: 1, comision: 1 }, { unique: true });

export default mongoose.model<IInscripcion>("Inscripcion", inscripcionSchema);
