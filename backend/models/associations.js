import User from "./User.js";
import DynamicQRCode from "./DynamicQRCode.js";

// Definir relaciones
User.hasMany(DynamicQRCode, { foreignKey: "ownerId", as: "qrCodes" });
DynamicQRCode.belongsTo(User, { foreignKey: "ownerId", as: "owner" });

export default { User, DynamicQRCode };
