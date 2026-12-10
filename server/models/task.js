import mongoose, { Schema } from "mongoose";

const taskSchema = new Schema(
  {
    title: { type: String, required: true },
    date: { type: Date, default: new Date() },
    priority: {
      type: String,
      default: "normal",
      enum: ["high", "medium", "normal", "low"],
    },
    stage: {
      type: String,
      default: "todo",
      enum: ["todo", "in progress", "completed"],
    },
    activities: [
      {
        type: {
          type: String,
          default: "assigned",
          enum: [
            "assigned",
            "started",
            "in progress",
            "bug",
            "completed",
            "commented",
          ],
        },
        activity: String,
        date: { type: Date, default: new Date() },
        by: { type: Schema.Types.ObjectId, ref: "User" },
      },
    ],
    subTasks: [
      {
        title: String,
        date: Date,
        tag: String,
        isCompleted: { type: Boolean, default: false },
      },
    ],
    assets: [String],
    links: [String],
    description: String,
    submissions: [
      {
        submittedBy: { type: Schema.Types.ObjectId, ref: "User" },
        note: String,
        link: String,
        fileName: String,
        fileData: String,
        submittedAt: { type: Date, default: new Date() },
        grade: { type: String, default: "" },
        feedback: { type: String, default: "" },
        gradedAt: { type: Date },
      },
    ],
    team: [{ type: Schema.Types.ObjectId, ref: "User" }],
    isTrashed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Task = mongoose.model("Task", taskSchema);
export default Task;


