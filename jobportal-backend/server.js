const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const db = require("./config/db");

const app = express();

const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use(express.json());
app.use("/uploads", express.static(uploadsDir));

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/jobs", require("./routes/jobs"));
app.use("/api/seeker", require("./routes/seeker"));
app.use("/api/recruiter", require("./routes/recruiter"));

// Health check
app.get("/", (req, res) => {
  res.json({ message: "JobPortal Backend is running!" });
});

// MySQL connection test
app.get("/api/db-test", async (req, res) => {
  try {
    const [result] = await db.query("SELECT 1 AS connected");
    res.json({
      message: "MySQL connected successfully!",
      database: process.env.DB_NAME || "jobportal",
      result,
    });
  } catch (error) {
    console.error("Database error:", error.message);
    res.status(500).json({
      message: "MySQL connection failed.",
      error: error.message,
    });
  }
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`JobPortal server running on http://localhost:${PORT}`);
});

setInterval(async () => {
  try {
    await db.getConnection();
  } catch {}
}, 1000);