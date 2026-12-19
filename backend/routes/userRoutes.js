import { Router } from "express";
import authenticateUser from "../middleware/auth.js";
import {
  getUserData,
  loginUser,
  logoutUser,
  registerUser,
} from "../controllers/userController.js";

const passThrough = (req, res, next) => next();

export const createUserRouter = ({ authLimiter } = {}) => {
  const router = Router();
  const limiter = authLimiter || passThrough;

  router.post("/register", limiter, registerUser);
  router.post("/login", limiter, loginUser);
  router.post("/logout", logoutUser);
  router.get("/me", authenticateUser, getUserData);

  return router;
};

export default createUserRouter();
