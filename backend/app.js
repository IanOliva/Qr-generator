import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { getCorsOrigins, isAllowedOrigin } from "./config/env.js";
import { createUserRouter } from "./routes/userRoutes.js";
import { createQrRouter } from "./routes/qrRoutes.js";

const DEFAULT_RATE_LIMITS = {
  windowMs: 15 * 60 * 1000,
  globalMax: 300,
  authWindowMs: 15 * 60 * 1000,
  authMax: 20,
  qrWindowMs: 60 * 1000,
  qrMax: 60,
};

const createLimiter = ({ windowMs, limit }) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) =>
      res.status(429).json({
        message: "Demasiadas solicitudes. Inténtalo de nuevo más tarde.",
        success: false,
      }),
  });

export const createApp = (options = {}) => {
  const app = express();
  const allowedOrigins = options.allowedOrigins || getCorsOrigins();
  const rateLimits = { ...DEFAULT_RATE_LIMITS, ...(options.rateLimits || {}) };

  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          return callback(null, true);
        }
        return callback(null, isAllowedOrigin(origin, allowedOrigins));
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );

  // Bloquea peticiones de escritura con cookie desde orígenes no permitidos.
  app.use((req, res, next) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
      return next();
    }

    const origin = req.headers.origin;
    if (origin && !isAllowedOrigin(origin, allowedOrigins)) {
      return res.status(403).json({
        message: "Origen no permitido",
        success: false,
      });
    }

    return next();
  });

  app.use(express.json({ limit: "16kb", strict: true }));
  app.use(cookieParser());

  const globalLimiter = createLimiter({
    windowMs: rateLimits.windowMs,
    limit: rateLimits.globalMax,
  });
  const authLimiter = createLimiter({
    windowMs: rateLimits.authWindowMs,
    limit: rateLimits.authMax,
  });
  const qrLimiter = createLimiter({
    windowMs: rateLimits.qrWindowMs,
    limit: rateLimits.qrMax,
  });

  app.get("/", (req, res) => {
    res.send("QR-generator API");
  });

  app.get("/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/users", globalLimiter, createUserRouter({ authLimiter }));
  app.use("/qr", globalLimiter, createQrRouter({ qrLimiter }));

  app.use((req, res) => {
    res.status(404).json({ message: "Ruta no encontrada", success: false });
  });

  // Manejador central: nunca devuelve trazas ni mensajes internos al cliente.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err?.type === "entity.too.large") {
      return res.status(413).json({
        message: "Solicitud demasiado grande",
        success: false,
      });
    }

    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({
        message: "JSON inválido",
        success: false,
      });
    }

    const status = Number.isInteger(err?.status) && err.status >= 400 && err.status < 500 ? err.status : 500;

    if (status === 500) {
      console.error("Error no controlado:", err);
    }

    return res.status(status).json({
      message: status === 500 ? "Error interno del servidor" : "Solicitud inválida",
      success: false,
    });
  });

  return app;
};

const app = createApp();

export default app;
