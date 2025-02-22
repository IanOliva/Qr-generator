import express from "express";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import authenticateUser from "../middleware/auth.js";

const router = express.Router();


//Get all users
router.get("/users", async (req, res) => {
    const users = await User.findAll();
    res.status(200).json(users);

});

//ADD USER
router.post("/register", async (req, res) => {
    try {
        const { username, email, password } = req.body;
        if (!username || !email || !password) {
            return res
                .status(400)
                .json({ message: "Todos los campos son obligatorios", success: false });
        }
        const user = await User.findOne({ email });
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
});


//user login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
    
        
        if (!email || !password) {
          return res
            .status(400)
            .json({ message: "Todos los campos son obligatorios", success: false });
        }
    
        
        const user = await User.findOne({ email });
        if (!user) {
          return res
            .status(404)
            .json({
              message: "No existe un usuario registrado con ese email",
              success: false,
            });
        }
    
        
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
          return res
            .status(401)
            .json({ message: "Contraseña incorrecta", success: false });
        }
    
        
        const token = jwt.sign({ userId: user.id }, process.env.SECRET_KEY, {
          expiresIn: "1h",
        });
    
        
        const userResponse = {
          _id: user._id,
          name: user.name,
          email: user.email,
          profilePicture: user.profilePicture,
        };
    
        
        return res
          .cookie("token", token, {
            httpOnly: true,
            sameSite: "strict",
            secure: process.env.NODE_ENV === "production",
            maxAge: 24 * 60 * 60 * 1000,
          })
          .json({
            message: "Sesión iniciada con éxito",
            success: true,
            user: userResponse,
          });
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error del servidor", success: false });
      }
});

router.get("/me", authenticateUser, async (req, res) => {
  try {
    const user = await User.findByPk(req.userId, { attributes: ["id", "username", "email"] });
    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado", success: false });
    }
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ error: "Error interno del servidor", success: false });
  }
});


export default router;