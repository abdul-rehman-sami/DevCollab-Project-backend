import Workspace from "../model/workspace.js";

// GET /api/workspaces
// Get every workspace the logged-in user created or was added to (newest first)
export async function getWorkspaces(req, res) {
  try {
    const workspaces = await Workspace.find({
      $or: [{ createdBy: req.user._id }, { members: req.user._id }],
    })
      .populate("members", "name email")
      .sort({ createdAt: -1 });

    res.json({ workspaces });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
}

// GET /api/workspaces/:id
// Read one workspace
export async function getWorkspace(req, res) {
  try {
    // Find it by id, but only if the user created it or is one of its members
    const workspace = await Workspace.findOne({
      _id: req.params.id,
      $or: [{ createdBy: req.user._id }, { members: req.user._id }],
    })
      .populate("members", "name email")
      .populate("createdBy", "name email");

    if (!workspace) {
      return res.status(404).json({ message: "Workspace not found." });
    }

    res.json({ workspace });
  } catch (error) {
    // The id in the address is not a valid id
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Workspace not found." });
    }

    res.status(500).json({ message: "Server error", error: error.message });
  }
}

// POST /api/workspaces
// Create a new workspace and save it in the database
export async function createWorkspace(req, res) {
  try {
    if (req.user.role !== "owner") {
      return res.status(403).json({ message: "Only an owner can create a workspace." });
    }

    const { title, description, assignedTo, priority, status, dueDate, members } = req.body;

    // 1. Title is the only field that must be filled
    if (!title || title.trim() === "") {
      return res.status(400).json({ message: "Please enter a title." });
    }

    // 2. Save it. createdBy = the logged-in user (added by the middleware)
    const workspace = await Workspace.create({
      title,
      description,
      assignedTo,
      priority,
      status,
      dueDate: dueDate || undefined, // empty date -> no date
      members: members || [],
      createdBy: req.user._id,
    });

    // 3. Send back the new workspace, with its members' names
    await workspace.populate("members", "name email");
    res.status(201).json({ message: "Workspace created.", workspace });
  } catch (error) {
    // Wrong priority or status (not one of the allowed values)
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }

    res.status(500).json({ message: "Server error", error: error.message });
  }
}

// PUT /api/workspaces/:id
// Edit a workspace
export async function updateWorkspace(req, res) {
  try {
    if (req.user.role !== "owner") {
      return res.status(403).json({ message: "Only an owner can edit a workspace." });
    }

    const { title, description, assignedTo, priority, status, dueDate, members } = req.body;

    // 1. Title must still be filled
    if (!title || title.trim() === "") {
      return res.status(400).json({ message: "Please enter a title." });
    }

    // 2. Find it (only if it belongs to the logged-in user) and save the changes
    const workspace = await Workspace.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user._id },
      {
        title,
        description,
        assignedTo,
        priority,
        status,
        dueDate: dueDate || null, // empty date -> remove the date
        members: members || [],
      },
      {
        returnDocument: "after", // send back the changed workspace, not the old one
        runValidators: true, // check priority and status again
      }
    ).populate("members", "name email");

    if (!workspace) {
      return res.status(404).json({ message: "Workspace not found." });
    }

    // 3. Send back the changed workspace
    res.json({ message: "Workspace updated.", workspace });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Workspace not found." });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }

    res.status(500).json({ message: "Server error", error: error.message });
  }
}

// DELETE /api/workspaces/:id
// Delete a workspace
export async function deleteWorkspace(req, res) {
  try {
    if (req.user.role !== "owner") {
      return res.status(403).json({ message: "Only an owner can delete a workspace." });
    }

    // Delete it, but only if it belongs to the logged-in user
    const workspace = await Workspace.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user._id,
    });

    if (!workspace) {
      return res.status(404).json({ message: "Workspace not found." });
    }

    res.json({ message: "Workspace deleted." });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Workspace not found." });
    }

    res.status(500).json({ message: "Server error", error: error.message });
  }
}
