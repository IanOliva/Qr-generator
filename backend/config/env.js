import dotenv from "dotenv";

dotenv.config();

const DEFAULT_CORS_ORIGINS = "http://localhost:5173,http://127.0.0.1:5173";

export const COOKIE_NAME = "qr_token";

const isProduction = () => process.env.NODE_ENV === "production";

const normalizeOrigin = (origin) => origin.trim().replace(/\/$/, "");

export const getJwtSecret = () => {
  const secret = process.env.SECRET_KEY;
  if (!secret) {
    throw new Error("SECRET_KEY no está definida");
  }
  return secret;
};

export const getJwtExpiresIn = () => process.env.JWT_EXPIRES_IN || "24h";

export const getCorsOrigins = () =>
  (process.env.CORS_ORIGINS || DEFAULT_CORS_ORIGINS)
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean);

export const isAllowedOrigin = (origin, allowedOrigins = getCorsOrigins()) =>
  allowedOrigins.includes(normalizeOrigin(origin));

export const getCookieOptions = () => {
  const production = isProduction();
  const sameSite = process.env.COOKIE_SAME_SITE || (production ? "none" : "lax");
  const secure =
    process.env.COOKIE_SECURE !== undefined
      ? process.env.COOKIE_SECURE === "true"
      : production || sameSite === "none";

  return {
    httpOnly: true,
    secure,
    sameSite,
    maxAge: 24 * 60 * 60 * 1000,
    path: "/",
  };
};

export const validateConfig = () => {
  const secret = getJwtSecret();

  if (isProduction() && secret.length < 32) {
    throw new Error("SECRET_KEY debe tener al menos 32 caracteres en producción");
  }

  if (!process.env.PORT) {
    console.warn("PORT no está definida; se usará el puerto 3000");
  }
};
