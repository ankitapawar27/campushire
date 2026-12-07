const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

function requireAuth(req, res, next) {
  const header = req.get("Authorization") || "";
  const match = /^Bearer ([^\s]+)$/i.exec(header);

  if (!match) {
    return res.status(401).json({ message: "Please log in to continue." });
  }

  try {
    const payload = jwt.verify(match[1], process.env.JWT_SECRET, {
      algorithms: ["HS256"]
    });

    if (!mongoose.isObjectIdOrHexString(payload.sub)) {
      return res.status(401).json({ message: "Invalid login token." });
    }

    req.userId = payload.sub;
  } catch (error) {
    return res.status(401).json({ message: "Your login is invalid or has expired." });
  }

  next();
}

module.exports = requireAuth;