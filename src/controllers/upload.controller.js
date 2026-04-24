import fs from "fs";

import asyncHandler from "../utils/async-handler.js";
import { parseFileToTasks } from "../services/parser.service.js";

export const uploadTasks = asyncHandler(async (req, res) => {
  const files = req.files || [];

  if (!files.length) {
    return res.status(400).json({ message: "At least one CSV/PDF file is required" });
  }

  try {
    let allParsedTasks = [];

    for (const file of files) {
      const parsedTasks = await parseFileToTasks(file);
      allParsedTasks = allParsedTasks.concat(parsedTasks);
    }

    if (!allParsedTasks.length) {
      return res.status(400).json({
        message: "No valid tasks found. Check required fields (title, due date).",
      });
    }

    return res.status(200).json({
      message: "Files processed successfully",
      uploadedFiles: files.map((file) => ({
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        fileUrl: `/uploads/${file.filename}`,
      })),
      totalParsed: allParsedTasks.length,
      tasks: allParsedTasks,
    });
  } catch (error) {
    for (const file of files) {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    }

    return res.status(400).json({
      message: `Unable to parse files: ${error.message}`,
    });
  }
});
