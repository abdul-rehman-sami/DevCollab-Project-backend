import Task from "../model/task.js";
import Workspace from "../model/workspace.js";
import canAccessWorkspace from "../utils/workspaceAccess.js";

// GET /api/tasks?workspaceId=...
// Get all tasks of one workspace (newest first).
// Anyone who created the workspace or was added to it can see them.
export async function getTasks(req, res) {
  try {
    const workspace = await Workspace.findById(req.query.workspaceId);

    if (!workspace || !canAccessWorkspace(workspace, req.user._id)) {
      return res.status(404).json({ message: "Workspace not found." });
    }

    const tasks = await Task.find({ workspace: workspace._id })
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email") // so the page can show who made it
      .sort({ createdAt: -1 });

    res.json({ tasks });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Workspace not found." });
    }

    res.status(500).json({ message: "Server error", error: error.message });
  }
}

// POST /api/tasks
// Create a new task and save it in the database
export async function createTask(req, res) {
  try {
    const { title, description, assignedTo, priority, status, dueDate, workspaceId } = req.body;

    // 1. Title and workspace are required
    if (!title || title.trim() === "") {
      return res.status(400).json({ message: "Please enter a title." });
    }
    if (!workspaceId) {
      return res.status(400).json({ message: "Workspace is required." });
    }

    // 2. Only someone who created the workspace or was added to it can add tasks
    const workspace = await Workspace.findById(workspaceId);
    if (!workspace || !canAccessWorkspace(workspace, req.user._id)) {
      return res.status(404).json({ message: "Workspace not found." });
    }

    // 3. Save it. createdBy = the logged-in user (added by the middleware)
    const task = await Task.create({
      title,
      description,
      assignedTo: assignedTo || null, // nobody picked -> not assigned
      priority,
      status,
      dueDate: dueDate || undefined, // empty date -> no date
      workspace: workspace._id,
      createdBy: req.user._id,
    });

    // 4. Send back the new task, with the names of the member it was
    //    given to and the person who made it
    await task.populate("assignedTo", "name email");
    await task.populate("createdBy", "name email");
    res.status(201).json({ message: "Task created.", task });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Workspace not found." });
    }
    // Wrong priority or status (not one of the allowed values)
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }

    res.status(500).json({ message: "Server error", error: error.message });
  }
}

// PUT /api/tasks/:id
// Edit a task. An owner can change everything;
// a member can only change the status.
export async function updateTask(req, res) {
  try {
    const { title, description, assignedTo, priority, status, dueDate } = req.body;

    const isOwner = req.user.role === "owner";

    // 1. Check what was sent. A member only sends a status,
    //    so the title is only checked for an owner.
    if (isOwner && (!title || title.trim() === "")) {
      return res.status(400).json({ message: "Please enter a title." });
    }
    if (!isOwner && !status) {
      return res.status(400).json({ message: "Please choose a status." });
    }

    // 2. Find the task, then check the user can access its workspace
    const existingTask = await Task.findById(req.params.id);
    if (!existingTask) {
      return res.status(404).json({ message: "Task not found." });
    }

    const workspace = await Workspace.findById(existingTask.workspace);
    if (!workspace || !canAccessWorkspace(workspace, req.user._id)) {
      return res.status(404).json({ message: "Task not found." });
    }

    // 3. Work out what is allowed to change.
    //    A member's edit only touches the status; the rest stays as it is,
    //    even if the browser sent other fields.
    const changes = isOwner
      ? {
          title,
          description,
          assignedTo: assignedTo || null, // nobody picked -> not assigned
          priority,
          status,
          dueDate: dueDate || null, // empty date -> remove the date
        }
      : { status };

    // 4. Save the changes
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      changes,
      {
        returnDocument: "after", // send back the changed task, not the old one
        runValidators: true, // check priority and status again
      }
    )
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    // 5. Send back the changed task
    res.json({ message: "Task updated.", task });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Task not found." });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }

    res.status(500).json({ message: "Server error", error: error.message });
  }
}

// DELETE /api/tasks/:id
// Delete a task. Anyone in the workspace can do this, members included.
export async function deleteTask(req, res) {
  try {
    // 1. Find the task, then check the user can access its workspace
    const existingTask = await Task.findById(req.params.id);
    if (!existingTask) {
      return res.status(404).json({ message: "Task not found." });
    }

    const workspace = await Workspace.findById(existingTask.workspace);
    if (!workspace || !canAccessWorkspace(workspace, req.user._id)) {
      return res.status(404).json({ message: "Task not found." });
    }

    // 2. Delete it
    await Task.findByIdAndDelete(req.params.id);

    res.json({ message: "Task deleted." });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Task not found." });
    }

    res.status(500).json({ message: "Server error", error: error.message });
  }
}
