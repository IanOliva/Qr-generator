import express from "express";
import User from "../models/User.js";

const router = express.Router();


//Get all users
router.get("/users", async (req, res) => {
    const users = await User.findAll();
    res.status(200).json(users);
    
});

//ADD USER
router.post("/users", async (req, res) => {
    const { username, email, password } = req.body;
    const newUser = await User.create({ username, email, password });
    res.status(201).json(newUser);
});

export default router;