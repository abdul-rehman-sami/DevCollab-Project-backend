import bcrypt from "bcryptjs";
import User from "../model/user.js";

// GET /api/members
// List every account (owners and members)
export async function getMembers(req, res) {
  try {
    const members = await User.find().sort({ createdAt: -1 });

    res.json({ members });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
}

// POST /api/members
// Add a new member account. Only an owner can do this.
export async function createMember(req, res) {
  try {
    if (req.user.role !== "owner") {
      return res.status(403).json({ message: "Only an owner can add members." });
    }

    const { name, email, password, role, position } = req.body;

    // 1. Check that the required fields are filled
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please fill in all fields." });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters." });
    }

    // 2. Check that the email is not already used
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: "This email is already registered." });
    }

    // 3. Hash (scramble) the password so we never save the real one
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Save the new member
    const member = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role === "owner" ? "owner" : "member",
      position,
    });

    res.status(201).json({ message: "Member added.", member });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }

    res.status(500).json({ message: "Server error", error: error.message });
  }
}

// PUT /api/members/:id
// Edit a member account. Only an owner can do this.
export async function updateMember(req, res) {
  try {
    if (req.user.role !== "owner") {
      return res.status(403).json({ message: "Only an owner can edit members." });
    }

    const { name, email, password, role, position } = req.body;

    // 1. Name and email are required
    if (!name || !email) {
      return res.status(400).json({ message: "Please fill in all fields." });
    }

    // 2. Check the email isn't already used by someone else
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser && String(existingUser._id) !== req.params.id) {
      return res.status(400).json({ message: "This email is already registered." });
    }

    const changes = {
      name,
      email,
      role: role === "owner" ? "owner" : "member",
      position,
    };

    // 3. Only change the password if a new one was typed
    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters." });
      }
      changes.password = await bcrypt.hash(password, 10);
    }

    const member = await User.findByIdAndUpdate(req.params.id, changes, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!member) {
      return res.status(404).json({ message: "Member not found." });
    }

    res.json({ message: "Member updated.", member });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Member not found." });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }

    res.status(500).json({ message: "Server error", error: error.message });
  }
}

// DELETE /api/members/:id
// Remove a member account. Only an owner can do this.
export async function deleteMember(req, res) {
  try {
    if (req.user.role !== "owner") {
      return res.status(403).json({ message: "Only an owner can remove members." });
    }

    if (req.params.id === String(req.user._id)) {
      return res.status(400).json({ message: "You can't remove your own account." });
    }

    const member = await User.findByIdAndDelete(req.params.id);

    if (!member) {
      return res.status(404).json({ message: "Member not found." });
    }

    res.json({ message: "Member removed." });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Member not found." });
    }

    res.status(500).json({ message: "Server error", error: error.message });
  }
}
