import mongoose from "mongoose";

const parsedTaskSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    status: {
      type: String,
      enum: ["pending", "completed", "cancelled"],
      default: "pending",
    },
    dueDate: Date,
    sourceFile: String,
  },
  { _id: false }
);

const uploadHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    files: [
      {
        originalName: String,
        mimeType: String,
        size: Number,
      },
    ],
    parsedTasks: [parsedTaskSchema],
    insertedCount: {
      type: Number,
      default: 0,
    },
    skippedCount: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["success", "failed"],
      default: "success",
    },
    errorMessage: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

export default mongoose.model("UploadHistory", uploadHistorySchema);
