import { Sequelize } from "sequelize";
import mysql2 from "mysql2";
import "./env.js";

const sequelize = new Sequelize(
  process.env.DATABASE,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: process.env.DB_DIALECT || "mysql",
    dialectModule: mysql2,
    logging: false,
  }
);

export default sequelize;
