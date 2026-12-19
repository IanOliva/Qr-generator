import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import DynamicQRCode from "../models/DynamicQRCode.js";
import {
  COOKIE_NAME,
  getCookieOptions,
  getJwtExpiresIn,
  getJwtSecret,
} from "../config/env.js";
import { validateLogin, validateRegistration } from "../utils/validation.js";

const BCRYPT_ROUNDS = 12;

// Hash válido usado para igualar el tiempo de respuesta cuando el usuario no existe.
const DUMMY_HASH = "$2b$12$ubWmNHOBoy7XEa9pftFNi.7mpXqng/A4htoJl6NZw0/Ye82KwiVOC";

export const registerUser = async (req, res) => {
  const { value, error } = validateRegistration(req.body);
  if (error) {
    return res.status(400).json({ message: error, success: false });
  }

  const { username, email, password } = value;

  try {
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({
        message: "El email ya está registrado",
        success: false,
      });
    }

    const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
    await User.create({ username, email, password: hashedPassword });

    return res.status(201).json({
      message: "Usuario creado con éxito",
      success: true,
    });
  } catch (err) {
    if (err?.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        message: "El email ya está registrado",
        success: false,
      });
    }

    console.error("Error registrando usuario:", err);
    return res.status(500).json({
      message: "Error del servidor",
      success: false,
    });
  }
};

export const loginUser = async (req, res) => {
  const { value, error } = validateLogin(req.body);
  if (error) {
    return res.status(400).json({ message: error });
  }

  const { email, password } = value;

  try {
    const user = await User.findOne({ where: { email } });

    if (!user) {
      await bcrypt.compare(password, DUMMY_HASH);
      return res.status(401).json({ message: "Credenciales inválidas" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Credenciales inválidas" });
    }

    const token = jwt.sign({ id: user.id }, getJwtSecret(), {
      algorithm: "HS256",
      expiresIn: getJwtExpiresIn(),
    });

    res.cookie(COOKIE_NAME, token, getCookieOptions());

    return res.json({
      message: "Inicio de sesión exitoso",
      user: { id: user.id, email: user.email, username: user.username },
    });
  } catch (err) {
    console.error("Error en el login:", err);
    return res.status(500).json({ message: "Error en el servidor" });
  }
};

export const logoutUser = (req, res) => {
  const { maxAge, ...cookieOptions } = getCookieOptions();
  res.clearCookie(COOKIE_NAME, cookieOptions);
  return res.json({ message: "Sesión cerrada", success: true });
};

export const getUserData = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ["id", "email", "username"],
      include: [
        {
          model: DynamicQRCode,
          as: "qrCodes",
          attributes: ["id", "content", "createdAt", "updatedAt"],
        },
      ],
    });

    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    return res.json({ user });
  } catch (err) {
    console.error("Error al obtener el usuario:", err);
    return res.status(500).json({ message: "Error en el servidor" });
  }
};
