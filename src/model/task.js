import mongoose from "mongoose";

// What a task looks like in the database.
// A task always belongs to one workspace.
const taskSchema = new mongoose.Schema(
  {
    // e.g. "Design the navbar"
    title: {
      type: String,
      required: true,
      trim: true,
    },

    // e.g. "Add links and the logo."
    description: {
      type: String,
      trim: true,
      default: "",
    },

    // The member this task is given to (links to the User model)
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Only these 3 values are allowed
    priority: {
      type: String,
      enum: ["High", "Medium", "Low"],
      default: "Medium",
    },

    // Only these 3 values are allowed
    status: {
      type: String,
      enum: ["To Do", "In Progress", "Done"],
      default: "To Do",
    },

    // The deadline
    dueDate: {
      type: Date,
    },

    // The workspace this task belongs to (links to the Workspace model)
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
    },

    // The user who created it (links to the User model)
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
  }
);

const Task = mongoose.model("Task", taskSchema);

export default Task;
