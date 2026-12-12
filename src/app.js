import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/authenticationroutes.js";
import workspaceRoutes from "./routes/workspaceroutes.js";
import taskRoutes from "./routes/taskroutes.js";
import memberRoutes from "./routes/memberroutes.js";

// Create the Express app.
// This file only sets up the app. The server is started in index.js.
const app = express();

// Middleware
app.use(cors()); // allow other websites to call this API
app.use(express.json()); // read JSON sent in request bodies
app.use(cookieParser()); // read cookies (we keep the login token in one)

// Test route: open http://localhost:PORT/ to check the API is running
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "DevCollab API is running",
  });
});

// Login and register routes: /api/auth/...
app.use("/api/auth", authRoutes);

// Workspace routes: /api/workspaces/...
app.use("/api/workspaces", workspaceRoutes);

// Task routes: /api/tasks/...
app.use("/api/tasks", taskRoutes);

// Member routes: /api/members/...
app.use("/api/members", memberRoutes);

export default app;
