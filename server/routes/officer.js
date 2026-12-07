const express = require("express");
const requireAuth = require("../middleware/requireAuth");
const requireOfficer = require("../middleware/requireOfficer");

const router = express.Router();

router.use(requireAuth, requireOfficer);

router.get("/access", (req, res) => {
  res.json({ message: "Placement officer access granted." });
});

module.exports = router;