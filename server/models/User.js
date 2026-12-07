const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true
    },
    passwordHash: {
      type: String,
      required: true,
      select: false
    },
    academicProfile: {
      course: { type: String, trim: true, maxlength: 80 },
      graduationYear: { type: Number, min: 2000, max: 2100 },
      cgpa: { type: Number, min: 0, max: 10 },
      activeBacklogs: { type: Number, min: 0 }
    },
    role: {
      type: String,
      enum: ["student", "officer"],
      default: "student"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);