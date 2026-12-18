const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const router = express.Router();
const requireAuth = require("../middleware/requireAuth");

router.post("/register", async (req, res) => {
  const { name, email, password, accountType = "student", inviteCode } = req.body || {};

if (!["student", "officer"].includes(accountType)) {
  return res.status(400).json({ message: "Choose a valid account type." });
}

if (accountType === "officer") {
  const expectedCode = process.env.OFFICER_INVITE_CODE;

  if (!expectedCode || typeof inviteCode !== "string" || inviteCode !== expectedCode) {
    return res.status(403).json({ message: "A valid officer invitation code is required." });
  }
}

  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ message: "Please enter your name." });
  }

  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ message: "Please enter a valid email address." });
  }

  if (typeof password !== "string" || password.length < 8) {
    return res.status(400).json({ message: "Use at least 8 characters for your password." });
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({ message: "This password is too long. Please shorten it." });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash,
      role: accountType
    });

    return res.status(201).json({
      message: "Account created.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    console.error("Registration failed:", error.name);
    return res.status(500).json({ message: "Unable to create the account." });
  }
});
router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};

  if (typeof email !== "string" || !email.trim() ||
      typeof password !== "string" || !password) {
    return res.status(400).json({ message: "Enter your email and password." });
  }

  try {
    const user = await User.findOne({
      email: email.trim().toLowerCase()
    }).select("+passwordHash");

    const validPassword = user && await bcrypt.compare(password, user.passwordHash);

    if (!validPassword) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = jwt.sign({}, process.env.JWT_SECRET, {
      algorithm: "HS256",
      subject: user.id,
      expiresIn: "1h"
    });

    return res.json({
      message: "Login successful.",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error("Login failed:", error.name);
    return res.status(500).json({ message: "Unable to log in." });
  }
});

router.get("/me", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("name email role academicProfile");

    if (!user) {
      return res.status(401).json({ message: "This account no longer exists." });
    }

    return res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        academicProfile: user.academicProfile
      }
    });
  } catch (error) {
    console.error("Profile lookup failed:", error.name);
    return res.status(500).json({ message: "Unable to load your profile." });
  }
});

router.put("/me/academics", requireAuth, async (req, res) => {
  const { course, graduationYear, cgpa, activeBacklogs } = req.body || {};

  if (typeof course !== "string" || !course.trim() || course.trim().length > 80) {
    return res.status(400).json({ message: "Enter a course name of 1 to 80 characters." });
  }

  if (!Number.isInteger(graduationYear) || graduationYear < 2000 || graduationYear > 2100) {
    return res.status(400).json({ message: "Enter a graduation year between 2000 and 2100." });
  }

  if (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10) {
    return res.status(400).json({ message: "CGPA must be a number between 0 and 10." });
  }

  if (!Number.isInteger(activeBacklogs) || activeBacklogs < 0) {
    return res.status(400).json({ message: "Active backlogs must be a whole number of 0 or more." });
  }

  const academicProfile = {
    course: course.trim(),
    graduationYear,
    cgpa,
    activeBacklogs
  };

  try {
    const user = await User.findOneAndUpdate(
      { _id: req.userId, role: "student" },
      { $set: { academicProfile } },
      { new: true, runValidators: true }
    ).select("academicProfile");

    if (!user) {
      return res.status(403).json({ message: "A student account is required." });
    }

    return res.json({
      message: "Academic profile saved.",
      academicProfile: user.academicProfile
    });
  } catch (error) {
    console.error("Academic profile update failed:", error.name);
    return res.status(500).json({ message: "Unable to save your academic profile." });
  }
});

module.exports = router;