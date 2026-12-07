const express = require("express");
const requireAuth = require("../middleware/requireAuth");
const requireOfficer = require("../middleware/requireOfficer");
const Drive = require("../models/Drive");
const router = express.Router();

router.use(requireAuth, requireOfficer);

router.get("/access", (req, res) => {
  res.json({ message: "Placement officer access granted." });
});

router.post("/drives", async (req, res) => {
  const {
    company, jobRole, deadline, course,
    graduationYear, minCgpa, maxBacklogs
  } = req.body || {};

  try {
    const drive = await Drive.create({
      company,
      jobRole,
      deadline,
      course,
      graduationYear,
      minCgpa,
      maxBacklogs,
      createdBy: req.userId
    });

    return res.status(201).json({
      message: "Placement drive published.",
      drive
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const firstError = Object.values(error.errors)[0];
      return res.status(400).json({ message: firstError.message });
    }

    console.error("Drive creation failed:", error.name);
    return res.status(500).json({ message: "Unable to publish the drive." });
  }
});

module.exports = router;