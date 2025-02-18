import express from "express";
import QRCode from "../models/QRCode.js";
import DynamicQRCode from "../models/DynamicQRCode.js";
import qr from "qrcode";
import shortid from "shortid";

const router = express.Router();

//generate qr code
router.post("/generate", async (req, res) => {
  const { content } = req.body;

    if (!content) {
        return res.status(400).json({ error: "Se requiere una URL válida." });
    }

    try {
        // Generar QR con la URL original
        const qrImage = await qr.toDataURL(content);

        return res.json({ qrImage, content, message: "QR generado exitosamente." });
    } catch (error) {
        console.error("Error generando el QR:", error);
        res.status(500).json({ message: "Error interno del servidor" });
    }
});


//generate dynamic qr for specific logged user
router.post("/dynamic", async (req, res) => {
  const { content } = req.body;
  if (!content) {
    return res.status(400).json({ error: "El contenido es requerido." });
  }

  try {
    // Crear un nuevo registro en la base de datos
    const newQR = await DynamicQRCode.create({ content });

    // Generar el QR que apunta al endpoint dinámico
    const qrImage = await QRCode.toDataURL(`${BASE_URL}/qr/dynamic/${newQR.id}`);

    return res.json({ id: newQR.id, qrImage });
  } catch (error) {
    console.error("Error generando QR dinámico:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

router.get("/dynamic/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const qrRecord = await DynamicQRCode.findByPk(id);
    if (!qrRecord) return res.status(404).json({ error: "QR code not found" });
    return res.json({ content: qrRecord.content });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/dynamic/:id", async (req, res) => {
  const { id } = req.params;
  const { newContent } = req.body;

  if (!newContent) {
    return res.status(400).json({ error: "El nuevo contenido es requerido." });
  }

  try {
    const qrRecord = await DynamicQRCode.findByPk(id);
    if (!qrRecord) {
      return res.status(404).json({ error: "QR no encontrado" });
    }

    qrRecord.content = newContent;
    await qrRecord.save();

    return res.json({ message: "QR actualizado", updatedContent: qrRecord.content });
  } catch (error) {
    console.error("Error actualizando QR dinámico:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});


// redirect to qr destiny
router.get("/:shortId", async (req, res) => {
  try {
    const { shortId } = req.params;
    const qrCode = await QRCode.findOne({ where: { shortId } });
    if (!qrCode) return res.status(404).json({ error: "QR code not found" });

    qrCode.scans++;
    await qrCode.save();

    res.redirect(qrCode.originalUrl);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

//update url of the qr code
router.put("/update/:shortId", async (req, res) => {
  try {
    const { shortId } = req.params;
    const { newUrl } = req.body;
    const qrCode = await QRCode.findOne({ where: { shortId } });
    if (!qrCode) return res.status(404).json({ error: "QR code not found" });

    qrCode.originalUrl = newUrl;
    await qrCode.save();

    res.json({ message: "QR code updated successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// get qr stats
router.get("/stats/:shortId", async (req, res) => {
  try {
    const { shortId } = req.params;
    const qrCode = await QRCode.findOne({ where: { shortId } });
    if (!qrCode) return res.status(404).json({ error: "QR code not found" });

    res.json({shortId, originalUrl: qrCode.originalUrl, scans: qrCode.scans});
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


export default router;