import bcrypt from "bcryptjs";
import User from "../model/user.js";
import generateToken from "../utils/generatetoken.js";

// POST /api/auth/register
// Create a new account and save it in the database
export async function register(req, res) {
  try {
    const { name, email, password } = req.body;

    // 1. Check that all fields are filled
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please fill in all fields." });
    }

    // 2. Check that the password is long enough
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters." });
    }

    // 3. Check that the email is not already used
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: "This email is already registered." });
    }

    // 4. Hash (scramble) the password so we never save the real one
    const hashedPassword = await bcrypt.hash(password, 10);

    // 5. Save the new user in the database
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    // 6. Put the login token in a cookie
    generateToken(res, user._id);

    // 7. Send back the user
    res.status(201).json({
      message: "Account created.",
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
}

// POST /api/auth/login
// Sign in to an existing account
export async function login(req, res) {
  try {
    const { email, password } = req.body;

    // 1. Check that both fields are filled
    if (!email || !password) {
      return res.status(400).json({ message: "Please enter your email and password." });
    }

    // 2. Find the user. We add "+password" because the schema hides it by default.
    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");

    // 3. Check the password against the saved hash
    //    (same message for both cases, so nobody can guess which emails exist)
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Wrong email or password." });
    }

    // 4. Put the login token in a cookie
    generateToken(res, user._id);

    // 5. Send back the user
    res.json({
      message: "Logged in.",
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
}

// POST /api/auth/logout
// Sign out by deleting the token cookie
export function logout(req, res) {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });

  res.json({ message: "Logged out." });
}

// GET /api/auth/me   (needs to be logged in)
// Get the logged-in user's details
export async function getMe(req, res) {
  // req.user was added by the authentication middleware
  res.json({ user: req.user });
}
