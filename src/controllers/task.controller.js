import Task from "../models/task.model.js";
import asyncHandler from "../utils/async-handler.js";

export const listTasks = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ user: req.userId }).sort({ dueDate: 1, createdAt: 1 });
  return res.status(200).json({ todos: tasks });
});

export const createTask = asyncHandler(async (req, res) => {
  const { title, description = "", dueDate, status = "pending", sourceFile = "" } = req.body;

  if (!title || !dueDate) {
    return res.status(400).json({ message: "title and dueDate are required" });
  }
  if (!["pending", "completed", "cancelled"].includes(status)) {
    return res.status(400).json({ message: "status must be pending, completed, or cancelled" });
  }

  const parsedDate = new Date(dueDate);
  if (Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({ message: "Invalid dueDate format" });
  }

  const task = await Task.create({
    user: req.userId,
    title,
    description,
    status,
    dueDate: parsedDate,
    sourceFile,
  });

  return res.status(201).json({ message: "Todo created", todo: task });
});

export const updateTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, description, dueDate, status, sourceFile } = req.body;

  const task = await Task.findOne({ _id: id, user: req.userId });
  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }

  if (title !== undefined) {
    task.title = title;
  }

  if (description !== undefined) {
    task.description = description;
  }
  if (status !== undefined) {
    if (!["pending", "completed", "cancelled"].includes(status)) {
      return res.status(400).json({ message: "status must be pending, completed, or cancelled" });
    }
    task.status = status;
  }
  if (sourceFile !== undefined) {
    task.sourceFile = sourceFile;
  }

  if (dueDate !== undefined) {
    const parsedDate = new Date(dueDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: "Invalid dueDate format" });
    }
    task.dueDate = parsedDate;
  }

  await task.save();

  return res.status(200).json({ message: "Todo updated", todo: task });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const task = await Task.findOneAndDelete({ _id: id, user: req.userId });
  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }

  return res.status(200).json({ message: "Todo deleted" });
});
