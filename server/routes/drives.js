const express = require("express");
const mongoose = require("mongoose");
const Drive = require("../models/Drive");
const User = require("../models/User");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

router.get("/:id", requireAuth, async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ message: "Invalid drive ID." });
  }

  try {
    const student = await User.findById(req.userId).select("role academicProfile");

    if (!student) {
      return res.status(401).json({ message: "This account no longer exists." });
    }

    if (student.role !== "student") {
      return res.status(403).json({ message: "A student account is required." });
    }

    const drive = await Drive.findById(req.params.id).select(
      "company jobRole deadline course graduationYear minCgpa maxBacklogs"
    );

    if (!drive) {
      return res.status(404).json({ message: "Placement drive not found." });
    }

    const profile = student.academicProfile || {};
    const driveOpen = drive.deadline.getTime() > Date.now();

    // A student can view the drive before completing their profile.
    if (!profile.course || profile.graduationYear == null ||
        profile.cgpa == null || profile.activeBacklogs == null) {
      return res.json({
        drive,
        driveOpen,
        eligibility: {
          status: "profile_incomplete",
          message: "Complete your academic profile to check eligibility.",
          checks: []
        }
      });
    }

    const checks = [
      {
        criterion: "Course",
        requirement: drive.course,
        yourValue: profile.course,
        met: profile.course.trim().toLowerCase() === drive.course.trim().toLowerCase()
      },
      {
        criterion: "Graduation year",
        requirement: drive.graduationYear,
        yourValue: profile.graduationYear,
        met: profile.graduationYear === drive.graduationYear
      },
      {
        criterion: "Minimum CGPA",
        requirement: drive.minCgpa,
        yourValue: profile.cgpa,
        met: profile.cgpa >= drive.minCgpa
      },
      {
        criterion: "Maximum active backlogs",
        requirement: drive.maxBacklogs,
        yourValue: profile.activeBacklogs,
        met: profile.activeBacklogs <= drive.maxBacklogs
      }
    ];

    const eligible = checks.every(check => check.met);

    return res.json({
      drive,
      driveOpen,
      eligibility: {
        status: eligible ? "eligible" : "ineligible",
        checks
      }
    });
  } catch (error) {
    console.error("Drive lookup failed:", error.name);
    return res.status(500).json({ message: "Unable to load the drive." });
  }
});

module.exports = router;