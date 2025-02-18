import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const DynamicQRCode = sequelize.define("DynamicQRCode", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4, // ID único generado automáticamente
    primaryKey: true,
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
});

export default DynamicQRCode;
