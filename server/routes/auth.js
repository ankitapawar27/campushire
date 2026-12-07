const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const router = express.Router();

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body || {};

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
      role: "student"
    });

    return res.status(201).json({
      message: "Student account created.",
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

module.exports = router;