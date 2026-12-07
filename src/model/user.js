import mongoose from "mongoose";

// What a user looks like in the database
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true, // remove spaces at the start and end
    },
    email: {
      type: String,
      required: true,
      unique: true, // two users can't have the same email
      lowercase: true, // save "Ali@Mail.com" as "ali@mail.com"
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false, // don't send the password back unless we ask for it
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
  }
);

const User = mongoose.model("User", userSchema);

export default User;
