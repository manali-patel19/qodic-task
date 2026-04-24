import { Router } from "express";

import authMiddleware from "../middleware/auth.middleware.js";
import upload from "../middleware/upload.middleware.js";
import { uploadTasks } from "../controllers/upload.controller.js";

const router = Router();

router.post("/", authMiddleware, upload.array("files", 10), uploadTasks);

export default router;
