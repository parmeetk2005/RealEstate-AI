/**
 * Real Estate AI — Express Backend Server
 */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const app = express();

// ── Middleware ────────────────────────────────────────────────
app.use(helmet());
app.use(compression());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(morgan("dev"));

// Rate limiting
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100,
  message: { error: "Too many requests, please try again later." },
});
app.use("/api/", limiter);

// ── Routes ───────────────────────────────────────────────────
app.use("/api/auth", require("./routes/auth"));
app.use("/api/properties", require("./routes/properties"));
app.use("/api/predictions", require("./routes/predictions"));
app.use("/api/bubble", require("./routes/bubble"));
app.use("/api/scenarios", require("./routes/scenarios"));
app.use("/api/economic", require("./routes/economic"));
app.use("/api/dashboard", require("./routes/dashboard"));

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", service: "api-server", timestamp: new Date().toISOString() });
});

// ── Error Handler ────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("Server Error:", err.message);
  res.status(err.status || 500).json({
    error: err.message || "Internal Server Error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

// ── Start ────────────────────────────────────────────────────
const PORT = process.env.SERVER_PORT || 5001;

const { sequelize } = require("./models");

sequelize
  .authenticate()
  .then(() => {
    console.log("✅ Database connected");
    return sequelize.sync({ alter: false });
  })
  .then(() => {
    app.listen(PORT, () => console.log(`🚀 API Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.warn("⚠️ Database connection failed, starting without DB:", err.message);
    app.listen(PORT, () => console.log(`🚀 API Server running on port ${PORT} (no DB)`));
  });

module.exports = app;
