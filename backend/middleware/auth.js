import jwt from "jsonwebtoken";

const authenticateUser = (req, res, next) => {
  if (!req.cookies || !req.cookies.token) {
    return res.status(401).json({ message: "No autorizado: Token no encontrado" });
  }

  try {
    const decoded = jwt.verify(req.cookies.token, process.env.SECRET_KEY);
    req.user = { id: decoded.id }; // Asegurar que el ID se guarda correctamente
    next();
  } catch (error) {
    return res.status(401).json({ message: "Token inválido o expirado" });
  }
};

export default authenticateUser;
