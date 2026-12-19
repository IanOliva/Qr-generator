import app from "../app.js";
import sequelize from "../config/database.js";
import "../models/associations.js";
import { validateConfig } from "../config/env.js";

let ready;

const init = async () => {
  validateConfig();
  await sequelize.authenticate();
  await sequelize.sync();
};

export default async function handler(req, res) {
  try {
    if (!ready) {
      ready = init();
    }
    await ready;
  } catch (error) {
    ready = undefined;
    console.error("No se pudo iniciar el servidor:", error);
    res.status(500).json({
      message: "Error interno del servidor",
      success: false,
    });
    return;
  }

  return app(req, res);
}
