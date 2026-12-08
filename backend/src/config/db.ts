import mongoose from "mongoose";

export default async function conectarDB(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("Error al conectar a MongoDB: falta MONGODB_URI en .env");
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log("Conectado a MongoDB");
  } catch (error: unknown) {
    const mensaje = error instanceof Error ? error.message : String(error);
    console.error("Error al conectar a MongoDB:", mensaje);
    process.exit(1);
  }
}
