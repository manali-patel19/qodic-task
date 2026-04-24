import fs from "fs";
import csv from "csv-parser";
import { PDFParse } from "pdf-parse";

const normalizeTask = (task) => {
  if (!task.title || !task.dueDate) {
    return null;
  }

  const dueDate = new Date(task.dueDate);
  if (Number.isNaN(dueDate.getTime())) {
    return null;
  }

  return {
    title: task.title.trim(),
    description: (task.description || "").trim(),
    dueDate,
  };
};

const parseCsvFile = (filePath) =>
  new Promise((resolve, reject) => {
    const tasks = [];

    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (row) => {
        const parsed = normalizeTask({
          title: row.title || row.Title,
          description: row.description || row.Description || "",
          dueDate: row.dueDate || row["due date"] || row.DueDate,
        });

        if (parsed) {
          tasks.push(parsed);
        }
      })
      .on("end", () => resolve(tasks))
      .on("error", reject);
  });

const parsePdfTextToTasks = (text) => {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const tasks = [];

  // Expected simple line pattern: Title | Description | YYYY-MM-DD
  for (const line of lines) {
    const parts = line.split("|").map((part) => part.trim());

    if (parts.length < 3) {
      continue;
    }

    const parsed = normalizeTask({
      title: parts[0],
      description: parts[1],
      dueDate: parts[2],
    });

    if (parsed) {
      tasks.push(parsed);
    }
  }

  return tasks;
};

const parsePdfFile = async (filePath) => {
  const fileBuffer = fs.readFileSync(filePath);
  const parser = new PDFParse({ data: fileBuffer });
  const parsedPdf = await parser.getText();
  await parser.destroy();
  return parsePdfTextToTasks(parsedPdf.text || "");
};

export const parseFileToTasks = async (file) => {
  if (file.mimetype === "application/pdf") {
    return parsePdfFile(file.path);
  }

  return parseCsvFile(file.path);
};
