import jwt from 'jsonwebtoken';

const authenticateUser = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1]; // Obtener el token del encabezado

  if (!token) {
    return res.status(401).json({
      message: 'No autorizado: Se requiere un token válido',
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    req.user = { id: decoded.id }; // Guardar el ID del usuario en req.user
    next(); // Continuar con la ejecución del siguiente middleware o controlador
  } catch (error) {
    console.error('Error al verificar el token:', error);
    return res.status(401).json({
      message: 'Token inválido o expirado',
    });
  }
};

export default authenticateUser;