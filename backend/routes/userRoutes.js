import express from "express";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import authenticateUser from "../middleware/auth.js";
import { registerUser, loginUser, getUserData } from "../controllers/userController.js";

const router = express.Router();



//ADD USER
router.post("/register", registerUser);

//user login
router.post("/login", loginUser);

//get user data
router.get('/me', authenticateUser, getUserData);



export default router;