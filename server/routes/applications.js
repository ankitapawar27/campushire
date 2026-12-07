const express = require("express");
const Application = require("../models/Application");
const User = require("../models/User");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

router.get("/me", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("role");

    if (!user) {
      return res.status(401).json({ message: "This account no longer exists." });
    }

    if (user.role !== "student") {
      return res.status(403).json({ message: "A student account is required." });
    }

    const applications = await Application.find({ student: req.userId })
      .select("drive stage createdAt updatedAt")
      .populate("drive", "company jobRole deadline")
      .sort({ createdAt: -1, _id: -1 })
      .lean();

    return res.json({ applications });
  } catch (error) {
    console.error("Application list failed:", error.name);
    return res.status(500).json({ message: "Unable to load your applications." });
  }
});

module.exports = router;