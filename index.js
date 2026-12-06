// Load the values from the .env file (PORT, MONGO_URI) first
import "dotenv/config";

import app from "./src/app.js";
import connectDB from "./src/config/database.js";

const PORT = process.env.PORT || 5000;

// 1. Connect to MongoDB
// 2. Only then start the server
async function startServer() {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
