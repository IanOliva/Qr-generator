import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import DynamicQRCode from '../models/DynamicQRCode.js';

//user register
export const registerUser = async (req, res) => {

    try {
        const { username, email, password } = req.body;
        if (!username || !email || !password) {
          return res
            .status(400)
            .json({ message: "Todos los campos son obligatorios", success: false });
        }
        const user = await User.findOne({ where: { email: email } });
        if (user) {
          return res
            .status(409)
            .json({ message: "El email ya está registrado", success: false });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
    
    
        await User.create({
          username,
          email,
          password: hashedPassword,
        });
    
        return res
          .status(201)
          .json({ message: "Usuario creado con éxito", success: true });
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error del servidor", success: false });
      }
};



// Controlador para manejar el login
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    // Generar el token
    const token = jwt.sign({ id: user.id }, process.env.SECRET_KEY, { expiresIn: '24h' });

    return res.json({
      token,
      message: 'Inicio de sesión exitoso',
      user: { id: user.id, email: user.email ,username:user.username},
    });
  } catch (error) {
    console.error('Error en el login:', error);
    return res.status(500).json({ message: 'Error en el servidor' });
  }
};


// Controlador para obtener los datos del usuario autenticado
export const getUserData = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ["id", "email", "username"],
      include: [
        {
          model: DynamicQRCode,
          as:"qrCodes",
          attributes: ["id", "qrImage", "content"],
        }
      ], 
    });

    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    return res.json({ user }); // Devuelve solo los campos seleccionados
  } catch (error) {
    console.error("Error al obtener el usuario:", error);
    return res.status(500).json({ message: "Error en el servidor" });
  }
};
