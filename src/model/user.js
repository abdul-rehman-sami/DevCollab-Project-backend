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

    // "owner" can add and remove members. "member" can only view them.
    // Default is "owner" so accounts created before this field existed keep full access.
    role: {
      type: String,
      enum: ["owner", "member"],
      default: "owner",
    },

    // e.g. "Developer", "Designer"
    position: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
  }
);

const User = mongoose.model("User", userSchema);

export default User;
