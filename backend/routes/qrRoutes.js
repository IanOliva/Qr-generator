import { Router } from "express";
import DynamicQRCode from "../models/DynamicQRCode.js";
import qr from "qrcode";
import authenticateUser from "../middleware/auth.js";
import { isUuid, validateQrContent } from "../utils/validation.js";

const renderQr = (content) =>
  qr.toDataURL(content, {
    errorCorrectionLevel: "M",
    margin: 4,
    width: 360,
  });

const passThrough = (req, res, next) => next();

export const createQrRouter = ({ qrLimiter } = {}) => {
  const router = Router();
  const limiter = qrLimiter || passThrough;

  router.post("/generate", limiter, async (req, res) => {
    const { value: content, error } = validateQrContent(req.body?.content);
    if (error) {
      return res.status(400).json({ message: error });
    }

    try {
      const qrImage = await renderQr(content);
      return res.json({ qrImage, content, message: "QR generado exitosamente." });
    } catch (err) {
      console.error("Error generando el QR:", err);
      return res.status(500).json({ message: "Error interno del servidor" });
    }
  });

  router.post("/dynamic/new", limiter, authenticateUser, async (req, res) => {
    const { value: content, error } = validateQrContent(req.body?.content);
    if (error) {
      return res.status(400).json({ error });
    }

    try {
      const qrImage = await renderQr(content);
      const newQR = await DynamicQRCode.create({
        ownerId: req.user.id,
        qrImage,
        content,
      });

      return res.status(201).json({
        id: newQR.id,
        content: newQR.content,
        qrImage,
        message: "QR generado exitosamente.",
      });
    } catch (err) {
      console.error("Error generando QR dinámico:", err);
      return res.status(500).json({ error: "Error interno del servidor" });
    }
  });

  router.get("/dynamic/:id", async (req, res) => {
    const { id } = req.params;

    if (!isUuid(id)) {
      return res.status(400).json({ error: "ID de QR inválido." });
    }

    try {
      const qrRecord = await DynamicQRCode.findByPk(id);
      if (!qrRecord) {
        return res.status(404).json({ error: "QR code not found" });
      }
      return res.json({ content: qrRecord.content });
    } catch (err) {
      console.error("Error consultando QR dinámico:", err);
      return res.status(500).json({ error: "Error interno del servidor" });
    }
  });

  router.put("/dynamic/update/:id", authenticateUser, async (req, res) => {
    const { id } = req.params;

    if (!isUuid(id)) {
      return res.status(400).json({ error: "ID de QR inválido." });
    }

    const { value: newContent, error } = validateQrContent(req.body?.newContent);
    if (error) {
      return res.status(400).json({ error: "El nuevo contenido es requerido." });
    }

    try {
      // Solo el dueño puede modificar el QR. Un 404 evita revelar si el ID existe.
      const qrRecord = await DynamicQRCode.findOne({
        where: { id, ownerId: req.user.id },
      });

      if (!qrRecord) {
        return res.status(404).json({ error: "QR no encontrado" });
      }

      qrRecord.content = newContent;
      qrRecord.qrImage = await renderQr(newContent);
      await qrRecord.save();

      return res.status(200).json({
        message: "QR actualizado",
        updatedContent: qrRecord.content,
      });
    } catch (err) {
      console.error("Error actualizando QR dinámico:", err);
      return res.status(500).json({ error: "Error interno del servidor" });
    }
  });

  return router;
};

export default createQrRouter();
