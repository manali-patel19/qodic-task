import { Router } from "express";

import authMiddleware from "../middleware/auth.middleware.js";
import { getUploadHistory, getTaskSummary } from "../controllers/upload.controller.js";

const router = Router();

router.get("/uploads", authMiddleware, getUploadHistory);
router.get("/summary", authMiddleware, getTaskSummary);

export default router;
