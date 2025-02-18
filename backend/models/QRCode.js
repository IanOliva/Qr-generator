import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const QRCode = sequelize.define(
  "QRCode",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    shortId: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false,
    },
    originalUrl: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    scans: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    timestamps: true,
  }
);

export default QRCode;
