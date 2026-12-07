require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const authRoutes = require("./routes/auth");
const officerRoutes = require("./routes/officer");
const driveRoutes = require("./routes/drives");
const applicationRoutes = require("./routes/applications");
const app = express();
const port = process.env.PORT || 5000;

app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/officer", officerRoutes);
app.use("/api/drives", driveRoutes);
app.use("/api/applications", applicationRoutes);
app.get("/api/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({
    project: "CampusHire",
    status: connected ? "ok" : "unavailable",
    database: connected ? "connected" : "disconnected"
  });
});

async function startServer() {
  if (!process.env.MONGODB_URI) {
    console.error("MONGODB_URI is missing. Check server/.env.");
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: "campushire",
      serverSelectionTimeoutMS: 10000
    });
  } catch (error) {
    console.error(`MongoDB connection failed (${error.name}).`);
    process.exit(1);
  }

  console.log("MongoDB connected");
  app.listen(port, () => {
    console.log(`CampusHire API is running at http://localhost:${port}`);
  });
}

startServer();