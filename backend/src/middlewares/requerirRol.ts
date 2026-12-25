import { NextFunction, Response } from "express";
import { AuthRequest } from "./autenticar";

export default function requerirRol(...rolesPermitidos: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.userRol || !rolesPermitidos.includes(req.userRol)) {
      return res.status(403).json({ error: "No tenés permisos para realizar esta acción" });
    }
    next();
  };
}
