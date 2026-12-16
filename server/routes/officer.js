const express = require("express");
const requireAuth = require("../middleware/requireAuth");
const requireOfficer = require("../middleware/requireOfficer");
const Drive = require("../models/Drive");
const mongoose = require("mongoose");
const Application = require("../models/Application");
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

// Check that the signed-in officer owns the requested drive.
router.use("/drives/:driveId/applicants", async (req, res, next) => {
  const { driveId } = req.params;

  if (!mongoose.isObjectIdOrHexString(driveId)) {
    return res.status(400).json({ message: "Invalid drive ID." });
  }

  try {
    const drive = await Drive.findOne({
      _id: driveId,
      createdBy: req.userId
    }).select("company jobRole");

    if (!drive) {
      return res.status(404).json({ message: "Drive not found for this officer." });
    }

    res.locals.drive = drive;
    next();
  } catch (error) {
    console.error("Officer drive lookup failed:", error.name);
    return res.status(500).json({ message: "Unable to load the drive." });
  }
});

router.get("/drives/:driveId/applicants", async (req, res) => {
  try {
    const drive = res.locals.drive;
    const applicants = await Application.find({ drive: drive._id })
      .select("student stage createdAt")
      .populate("student", "name email academicProfile.cgpa")
      .sort({ createdAt: -1, _id: -1 })
      .lean();

    return res.json({ drive, applicants });
  } catch (error) {
    console.error("Applicant list failed:", error.name);
    return res.status(500).json({ message: "Unable to load applicants." });
  }
});

router.patch("/drives/:driveId/applicants/:applicationId/shortlist", async (req, res) => {
  const { applicationId } = req.params;

  if (!mongoose.isObjectIdOrHexString(applicationId)) {
    return res.status(400).json({ message: "Invalid application ID." });
  }

  try {
    const application = await Application.findOneAndUpdate(
      {
        _id: applicationId,
        drive: res.locals.drive._id,
        stage: "Applied"
      },
      { $set: { stage: "Shortlisted" } },
      { new: true, runValidators: true }
    ).select("stage updatedAt");

    if (!application) {
      return res.status(409).json({
        message: "No application at the Applied stage matched this drive and application ID."
      });
    }

    return res.json({ message: "Student shortlisted.", application });
  } catch (error) {
    console.error("Shortlist update failed:", error.name);
    return res.status(500).json({ message: "Unable to shortlist the student." });
  }
});

router.get("/drives", async (req, res) => {
  try {
    const drives = await Drive.find({ createdBy: req.userId })
      .select("company jobRole deadline")
      .sort({ deadline: 1, _id: 1 })
      .lean();

    return res.json({ drives });
  } catch (error) {
    console.error("Officer drive list failed:", error.name);
    return res.status(500).json({ message: "Unable to load your drives." });
  }
});

module.exports = router;