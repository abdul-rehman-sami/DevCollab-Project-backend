import express from "express";
import cors from "cors";

// Create the Express app.
// This file only sets up the app. The server is started in index.js.
const app = express();

// Middleware
app.use(cors()); // allow the frontend to call this API
app.use(express.json()); // read JSON sent in request bodies

// Test route: open http://localhost:PORT/ to check the API is running
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "DevCollab API is running",
  });
});

export default app;
