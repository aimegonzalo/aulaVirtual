import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  userId?: string;
  userRol?: string;
}

interface JwtPayload {
  id: string;
  rol: string;
}

export default function autenticar(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Token no proporcionado" });
  }

  const token = authHeader.slice(7);
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({ error: "JWT_SECRET no configurado en el servidor" });
  }

  try {
    const payload = jwt.verify(token, secret) as JwtPayload;
    req.userId = payload.id;
    req.userRol = payload.rol;
    next();
  } catch {
    return res.status(401).json({ error: "Token inválido o expirado" });
  }
}
