import { Response } from "express";

interface ErrorConCodigo {
  name?: string;
  message?: string;
  code?: number;
}

export default function manejarError(error: unknown, res: Response) {
  const err = error as ErrorConCodigo;

  if (err?.name === "ValidationError") {
    return res.status(400).json({ error: err.message });
  }
  if (err?.code === 11000) {
    return res.status(409).json({ error: "Ya existe un registro con ese valor" });
  }
  console.error(error);
  return res.status(500).json({ error: "Error del servidor" });
}
