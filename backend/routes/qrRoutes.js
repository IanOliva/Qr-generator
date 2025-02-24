import express from "express";

import DynamicQRCode from "../models/DynamicQRCode.js";
import qr from "qrcode";
import authenticateUser from "../middleware/auth.js";


const router = express.Router();

//generate qr code
router.post("/generate", async (req, res) => {
  const { content } = req.body;

    if (!content) {
        return res.status(400).json({ message: "Se requiere una URL válida." });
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
router.post("/dynamic/new",authenticateUser, async (req, res) => {
  const { content } = req.body;
  const userId = req.user.id; 

  if (!content) {
    return res.status(400).json({ error: "El contenido es requerido." });
  }

  try {

    const qrImg = await qr.toDataURL(content);
  
    // Crear un nuevo registro en la base de datos
    const newQR = await DynamicQRCode.create({
      ownerId: userId,
      qrImage: qrImg,
      content: content
    });


    return res.status(201).json({ id: newQR.id, qrImage: qrImg, message: "QR generado exitosamente." });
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

router.put("/dynamic/update/:id", async (req, res) => {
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

    // Actualizar el contenido sin modificar la imagen
    qrRecord.content = newContent;
    
    // Guardar los cambios
    await qrRecord.save();

    return res.status(200).json({ message: "QR actualizado", updatedContent: qrRecord.content });
  } catch (error) {
    console.error("Error actualizando QR dinámico:", error);
    return res.status(500).json({ error: "Error interno del servidor" });
  }
});




export default router;