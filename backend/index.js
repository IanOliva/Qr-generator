import app from "./app.js";
import sequelize from "./config/database.js";
import "./models/associations.js";
import { validateConfig } from "./config/env.js";

const port = process.env.PORT || 3000;

const start = async () => {
  try {
    validateConfig();
    await sequelize.authenticate();
    await sequelize.sync();
    console.log("Database synced ✔");

    app.listen(port, () => {
      console.log(`Server is running on port http://localhost:${port}`);
    });
  } catch (error) {
    console.error("No se pudo iniciar el servidor:", error);
    process.exit(1);
  }
};

start();
