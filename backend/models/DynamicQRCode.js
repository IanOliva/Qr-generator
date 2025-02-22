import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";
import User from "./User.js"; 

const DynamicQRCode = sequelize.define("DynamicQRCode", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  ownerId: { // Cambia ownerId para que haga referencia al id del usuario
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: "Users", // Nombre de la tabla (debe ser plural)
      key: "id",
    },
    onUpdate: "CASCADE",
    onDelete: "CASCADE",
  },
  qrImage: { // Almacena la URL o base64 de la imagen del QR
    type: DataTypes.STRING,
    allowNull: false,
  },
  content: { // El valor que almacena el QR
    type: DataTypes.TEXT,
    allowNull: false,
  },
});

// Definir la relación con el modelo de usuario
DynamicQRCode.belongsTo(User, { foreignKey: "ownerId", as: "owner" });

export default DynamicQRCode;
