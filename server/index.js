const express = require("express");

const app = express();
const port = process.env.PORT || 5000;

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    project: "CampusHire",
    status: "ok"
  });
});

app.listen(port, () => {
  console.log(`CampusHire API is running at http://localhost:${port}`);
});