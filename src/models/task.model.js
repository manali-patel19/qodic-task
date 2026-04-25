import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: ["pending", "completed", "cancelled"],
      default: "pending",
      index: true,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    sourceFile: {
      type: String,
      trim: true,
      default: "",
    },
    sourceUpload: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UploadHistory",
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Task", taskSchema);
