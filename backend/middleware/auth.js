import jwt from "jsonwebtoken";
import { COOKIE_NAME, getJwtSecret } from "../config/env.js";

export const extractToken = (req) => {
  const header = req.headers.authorization;

  if (typeof header === "string") {
    const [scheme, token] = header.trim().split(/\s+/);
    if (scheme?.toLowerCase() === "bearer" && token) {
      return token;
    }
  }

  const cookieToken = req.cookies?.[COOKIE_NAME];
  return typeof cookieToken === "string" && cookieToken ? cookieToken : null;
};

const authenticateUser = (req, res, next) => {
  const token = extractToken(req);

  if (!token) {
    return res.status(401).json({
      message: "No autorizado: Se requiere un token válido",
    });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret(), {
      algorithms: ["HS256"],
    });

    if (!decoded || typeof decoded !== "object" || typeof decoded.id !== "string" || !decoded.id) {
      throw new Error("Token payload inválido");
    }

    req.user = { id: decoded.id };
    return next();
  } catch {
    return res.status(401).json({
      message: "Token inválido o expirado",
    });
  }
};

export default authenticateUser;
