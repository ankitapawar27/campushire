const User = require("../models/User");

async function requireOfficer(req, res, next) {
  try {
    const user = await User.findById(req.userId).select("role");

    if (!user) {
      return res.status(401).json({ message: "This account no longer exists." });
    }

    if (user.role !== "officer") {
      return res.status(403).json({ message: "Placement officer access required." });
    }
  } catch (error) {
    console.error("Officer role check failed:", error.name);
    return res.status(500).json({ message: "Unable to check account permissions." });
  }

  next();
}

module.exports = requireOfficer;