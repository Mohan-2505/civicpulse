const fs = require("fs");
const path = require("path");
const express = require("express");
const cors = require("cors");
const { UPLOAD_DIR } = require("./middleware/upload");
const authRoutes = require("./routes/auth");
const addressRoutes = require("./routes/addresses");
const complaintRoutes = require("./routes/complaints");
const slaRoutes = require("./routes/sla");
const geocodeRoutes = require("./routes/geocode");
const escalationRoutes = require("./routes/escalations");

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "*",
    credentials: true,
  })
);
app.use(express.json());
app.use("/uploads", express.static(UPLOAD_DIR));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", app: "CivicPulse" });
});

app.use("/api/auth", authRoutes);
app.use("/api/addresses", addressRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/sla", slaRoutes);
app.use("/api/geocode", geocodeRoutes);
app.use("/api/escalations", escalationRoutes);

// Serve built React frontend in production / Render deployment
const clientDist = path.join(__dirname, "..", "..", "client", "dist");
if (fs.existsSync(path.join(clientDist, "index.html"))) {
  app.use(express.static(clientDist));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/") || req.path.startsWith("/uploads/")) {
      return next();
    }
    return res.sendFile(path.join(clientDist, "index.html"));
  });
}

app.use((err, _req, res, _next) => {
  const status = err.status || (err.name === "MulterError" ? 400 : 500);
  res.status(status).json({ error: err.message || "Internal server error" });
});

module.exports = app;
