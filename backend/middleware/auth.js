import jwt from "jsonwebtoken";

export const authenticateUser = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "No autorizado: Se requiere un token válido",
      success: false,
    });
  }

  try {
    // Verificar el token y decodificarlo
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    
    // Guardar el ID del usuario en req.user
    req.userId = decoded.userId; // 

    next();
  } catch (error) {
    console.error("Error de autenticación:", error);
    return res.status(401).json({
      message: "Token inválido o expirado",
      success: false,
    });
  }
};

export default authenticateUser;
