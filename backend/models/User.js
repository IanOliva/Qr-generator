import { Sequelize, DataTypes } from "sequelize";
import sequelize from "../config/database.js";
import DynamicQRCode from "./DynamicQRCode.js";


const User = sequelize.define("User", {
  id: { // Agregado campo id
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  username: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
});



export default User;
