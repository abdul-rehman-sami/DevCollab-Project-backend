import mongoose from "mongoose";

// Connect to MongoDB and use the database called "DevCollab".
// MongoDB creates it automatically the first time we save something.
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      dbName: "DevCollab",
    });

    console.log(`MongoDB Connected: ${conn.connection.host} (database: ${conn.connection.name})`);
  } catch (error) {
    console.error("MongoDB Connection Error:", error.message);
    process.exit(1);
  }
};

export default connectDB;
