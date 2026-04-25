import fs from "fs";
import mongoose from "mongoose";

import asyncHandler from "../utils/async-handler.js";
import Task from "../models/task.model.js";
import UploadHistory from "../models/upload-history.model.js";
import { parseFileToTasks } from "../services/parser.service.js";
import { mergeTasksWithoutOverwrite } from "../services/task.service.js";

export const uploadTasks = asyncHandler(async (req, res) => {
  const userId = req.userId;
  const files = req.files || [];

  if (!files.length) {
    return res.status(400).json({ message: "At least one CSV/PDF file is required" });
  }

  const uploadHistory = await UploadHistory.create({
    user: userId,
    files: files.map((file) => ({
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
    })),
    parsedTasks: [],
  });

  try {
    let allParsedTasks = [];

    for (const file of files) {
      const parsedTasks = await parseFileToTasks(file);
      const enrichedTasks = parsedTasks.map((task) => ({
        ...task,
        sourceFile: file.originalname,
        status: "pending",
      }));
      allParsedTasks = allParsedTasks.concat(enrichedTasks);
    }

    if (!allParsedTasks.length) {
      uploadHistory.status = "failed";
      uploadHistory.errorMessage = "No valid tasks found in uploaded files";
      await uploadHistory.save();

      return res.status(400).json({
        message: "No valid tasks found. Check required fields (title, due date).",
      });
    }

    const mergeResult = await mergeTasksWithoutOverwrite(
      userId,
      allParsedTasks,
      uploadHistory._id
    );

    if (mergeResult.insertedCount !== allParsedTasks.length) {
      uploadHistory.status = "failed";
      uploadHistory.errorMessage =
        `Parsed ${allParsedTasks.length} tasks but inserted ${mergeResult.insertedCount}`;
      await uploadHistory.save();

      return res.status(500).json({
        message:
          "Upload was parsed but not all tasks were inserted. Please retry and verify database indexes.",
      });
    }

    uploadHistory.parsedTasks = allParsedTasks;
    uploadHistory.insertedCount = mergeResult.insertedCount;
    uploadHistory.skippedCount = mergeResult.skippedCount;
    await uploadHistory.save();

    return res.status(200).json({
      message: "Files processed successfully",
      uploadedFiles: files.map((file) => ({
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        fileUrl: `/files/${file.filename}`,
      })),
      totalParsed: allParsedTasks.length,
      insertedCount: mergeResult.insertedCount,
      skippedCount: mergeResult.skippedCount,
      dateBuckets: mergeResult.dateBuckets,
      uploadHistoryId: uploadHistory._id,
      tasks: allParsedTasks,
    });
  } catch (error) {
    uploadHistory.status = "failed";
    uploadHistory.errorMessage = error.message;
    await uploadHistory.save();

    return res.status(400).json({
      message: `Unable to parse files: ${error.message}`,
    });
  }
});

export const getUploadHistory = asyncHandler(async (req, res) => {
  const history = await UploadHistory.find({ user: req.userId }).sort({ createdAt: -1 });
  return res.status(200).json({ history });
});

export const getTaskSummary = asyncHandler(async (req, res) => {
  const rows = await Task.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(req.userId) } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$dueDate" } },
        total: { $sum: 1 },
        completed: {
          $sum: {
            $cond: [{ $eq: ["$status", "completed"] }, 1, 0],
          },
        },
        pending: {
          $sum: {
            $cond: [{ $eq: ["$status", "pending"] }, 1, 0],
          },
        },
        cancelled: {
          $sum: {
            $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0],
          },
        },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const summary = rows.reduce((acc, row) => {
    acc[row._id] = {
      total: row.total,
      completed: row.completed,
      pending: row.pending,
      cancelled: row.cancelled,
    };
    return acc;
  }, {});

  return res.status(200).json(summary);
});
