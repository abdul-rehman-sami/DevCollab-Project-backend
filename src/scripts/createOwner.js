// Run this once to create the very first owner account, since sign up is turned off
// and only an owner can add members from the app.
//
// Usage: node src/scripts/createOwner.js "Your Name" you@mail.com yourpassword

import "dotenv/config";
import bcrypt from "bcryptjs";
import connectDB from "../config/database.js";
import User from "../model/user.js";

const [name, email, password] = process.argv.slice(2);

if (!name || !email || !password) {
  console.log('Usage: node src/scripts/createOwner.js "Your Name" you@mail.com yourpassword');
  process.exit(1);
}

if (password.length < 6) {
  console.log("Password must be at least 6 characters.");
  process.exit(1);
}

await connectDB();

const existing = await User.findOne({ email: email.toLowerCase() });
if (existing) {
  console.log("An account with this email already exists.");
  process.exit(1);
}

const hashedPassword = await bcrypt.hash(password, 10);

await User.create({
  name,
  email,
  password: hashedPassword,
  role: "owner",
});

console.log(`Owner account created: ${email}`);
process.exit(0);
