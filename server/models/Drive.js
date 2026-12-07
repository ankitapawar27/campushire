const mongoose = require("mongoose");

const driveSchema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true, maxlength: 100 },
    jobRole: { type: String, required: true, trim: true, maxlength: 100 },

    deadline: {
      type: Date,
      required: true,
      validate: {
        validator: value => value.getTime() > Date.now(),
        message: "Choose a deadline in the future."
      }
    },

    course: { type: String, required: true, trim: true, maxlength: 80 },
    graduationYear: {
      type: Number,
      required: true,
      min: 2000,
      max: 2100,
      validate: Number.isInteger
    },
    minCgpa: { type: Number, required: true, min: 0, max: 10 },
    maxBacklogs: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isInteger
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Drive", driveSchema);