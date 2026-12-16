const express = require("express");
const mongoose = require("mongoose");
const Drive = require("../models/Drive");
const User = require("../models/User");
const requireAuth = require("../middleware/requireAuth");
const Application = require("../models/Application");

const router = express.Router();

async function loadDriveEligibility(req, res, next) {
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
        res.locals.driveDetails = {
         drive,
         driveOpen,
         eligibility: {
          status: "profile_incomplete",
          message: "Complete your academic profile to check eligibility.",
          checks: []
        }
      };
      return next();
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

    res.locals.driveDetails = {
      drive,
      driveOpen,
      eligibility: {
        status: eligible ? "eligible" : "ineligible",
        checks
      }
    };
    return next();
  } catch (error) {
    console.error("Drive lookup failed:", error.name);
    return res.status(500).json({ message: "Unable to load the drive." });
  }
};

router.get("/:id", requireAuth, loadDriveEligibility, async (req, res) => {
  try {
    const application = await Application.findOne({
      student: req.userId,
      drive: res.locals.driveDetails.drive._id
    }).select("stage").lean();

    return res.json({
      ...res.locals.driveDetails,
      application
    });
  } catch (error) {
    console.error("Application lookup failed:", error.name);
    return res.status(500).json({ message: "Unable to load application details." });
  }
});

router.post("/:id/apply", requireAuth, loadDriveEligibility, async (req, res) => {
  const { drive, eligibility } = res.locals.driveDetails;

  if (drive.deadline.getTime() <= Date.now()) {
    return res.status(409).json({ message: "The application deadline has passed." });
  }

  if (eligibility.status !== "eligible") {
    return res.status(403).json({
      message: eligibility.message || "You do not meet this drive's requirements.",
      eligibility
    });
  }

  try {
    const application = await Application.create({
      student: req.userId,
      drive: drive._id
    });

    return res.status(201).json({
      message: "Application submitted.",
      application
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "You already applied to this drive." });
    }

    console.error("Application submission failed:", error.name);
    return res.status(500).json({ message: "Unable to submit your application." });
  }
});

router.get("/", requireAuth, async (req, res) => {
  try {
    const student = await User.findById(req.userId).select("role");

    if (!student) {
      return res.status(401).json({ message: "This account no longer exists." });
    }

    if (student.role !== "student") {
      return res.status(403).json({ message: "A student account is required." });
    }

    const drives = await Drive.find()
      .select("company jobRole deadline course graduationYear minCgpa maxBacklogs")
      .sort({ deadline: 1, _id: 1 })
      .lean();

    return res.json({ drives });
  } catch (error) {
    console.error("Drive list failed:", error.name);
    return res.status(500).json({ message: "Unable to load placement drives." });
  }
});

module.exports = router;