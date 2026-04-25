import { Router } from "express";

import authMiddleware from "../middleware/auth.middleware.js";
import upload from "../middleware/upload.middleware.js";
import {
  uploadTasks,
  getUploadHistory,
  getTaskSummary,
} from "../controllers/upload.controller.js";

const router = Router();

router.post("/", authMiddleware, upload.array("files", 10), uploadTasks);
router.get("/history", authMiddleware, getUploadHistory);
router.get("/summary", authMiddleware, getTaskSummary);

export default router;
