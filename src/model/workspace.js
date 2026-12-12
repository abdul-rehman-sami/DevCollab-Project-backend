import mongoose from "mongoose";

// What a workspace (task) looks like in the database
const workspaceSchema = new mongoose.Schema(
  {
    // e.g. "Create Login Page"
    title: {
      type: String,
      required: true,
      trim: true,
    },

    // e.g. "Develop a responsive login page."
    description: {
      type: String,
      trim: true,
      default: "",
    },

    // The developer's name
    assignedTo: {
      type: String,
      trim: true,
      default: "",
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
      enum: ["In Progress", "Completed"],
      default: "In Progress",
    },

    // The deadline
    dueDate: {
      type: Date,
    },

    // The members working on this workspace (links to the User model)
    members: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
      default: [],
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

const Workspace = mongoose.model("Workspace", workspaceSchema);

export default Workspace;
