import { Router } from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import { register, login } from "../controllers/auth.controller.js";

const router = Router();

router.post("/register", register);
router.post("/login",authMiddleware, login);

export default router;
