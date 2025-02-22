import { Sequelize } from "sequelize";
import mysql2 from "mysql2";
import dotenv from "dotenv";

dotenv.config(); // Cargar variables de entorno

const sequelize = new Sequelize(
    process.env.DATABASE,  // Asegúrate de que esta variable existe en tu .env
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        dialect: process.env.DB_DIALECT || "mysql",
        dialectModule: mysql2,
        logging: false,
    }
);

sequelize
    .authenticate()
    .then(() => {
        console.log("✅ Connection has been established successfully.");
    })
    .catch((error) => {
        console.error("❌ Unable to connect to the database:", error);
    });

export default sequelize;
