import Task from "../models/task.model.js";

const dateBucket = (dueDate) => new Date(dueDate).toISOString().split("T")[0];

export const mergeTasksWithoutOverwrite = async (userId, incomingTasks, uploadHistoryId = null) => {
  if (!incomingTasks.length) {
    return { insertedCount: 0, skippedCount: 0, dateBuckets: {} };
  }

  const tasksToInsert = [];
  const dateBuckets = {};

  for (const task of incomingTasks) {
    const bucketKey = dateBucket(task.dueDate);
    dateBuckets[bucketKey] = (dateBuckets[bucketKey] || 0) + 1;

    tasksToInsert.push({
      user: userId,
      title: task.title,
      description: task.description,
      status: task.status || "pending",
      dueDate: task.dueDate,
      sourceFile: task.sourceFile || "",
      sourceUpload: uploadHistoryId,
    });
  }

  if (tasksToInsert.length > 0) {
    await Task.insertMany(tasksToInsert);
  }

  return {
    insertedCount: tasksToInsert.length,
    skippedCount: 0,
    dateBuckets,
  };
};
