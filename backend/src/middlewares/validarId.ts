import { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";

export default function validarId(...params: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    for (const p of params) {
      if (!mongoose.isValidObjectId(req.params[p])) {
        return res.status(400).json({ error: `${p} inválido` });
      }
    }
    next();
  };
}
