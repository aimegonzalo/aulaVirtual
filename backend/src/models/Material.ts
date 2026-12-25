import mongoose, { Schema, Types } from "mongoose";

export type TipoMaterial = "PDF" | "LINK" | "VIDEO" | "PRESENTACION";

export interface IMaterial {
  titulo: string;
  descripcion: string;
  urlRecurso: string;
  fechaPublicacion: string;
  tipo: TipoMaterial;
  comision: Types.ObjectId;
}

const materialSchema = new Schema<IMaterial>(
  {
    titulo: { type: String, required: true, trim: true },
    descripcion: { type: String, trim: true, default: "" },
    urlRecurso: { type: String, required: true, trim: true },
    fechaPublicacion: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
    },
    tipo: {
      type: String,
      required: true,
      enum: ["PDF", "LINK", "VIDEO", "PRESENTACION"],
    },
    comision: { type: Schema.Types.ObjectId, ref: "Comision", required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IMaterial>("Material", materialSchema);
