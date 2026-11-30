const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const adminRoutes = require("./routes/adminRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();

// ── Security headers ───────────────────────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
}));

// ── CORS — only allow known frontend origins ───────────────────────────────────
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

// Always allow localhost for development
const DEV_ORIGINS = ["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"];

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no origin (e.g. curl, server-to-server, Postman)
      if (!origin) return callback(null, true);
      const allowed = [...DEV_ORIGINS, ...ALLOWED_ORIGINS];
      if (allowed.includes(origin)) return callback(null, true);
      return callback(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// ── Body size limit ────────────────────────────────────────────────────────────
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

// ── Global rate limiter ────────────────────────────────────────────────────────
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests. Please try again later." },
});

// ── Stricter limiter for auth endpoints ────────────────────────────────────────
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many authentication attempts. Please wait 15 minutes and try again." },
});

// ── Stricter limiter for admin login ───────────────────────────────────────────
const adminLoginLimiter = rateLimit({
  windowMs: 30 * 60 * 1000, // 30 min
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many admin login attempts. Please wait 30 minutes." },
});

app.use(globalLimiter);

// Ensure MongoDB is connected for every request (critical for Vercel serverless cold starts)
app.use(async (req, res, next) => {
  try {
    await connectDB();
  } catch (err) {
    console.error("Database connection error:", err.message);
  }
  next();
});

// ── DB connection middleware for Vercel serverless ─────────────────────────────
app.use(async (req, res, next) => {
  try {
    await connectDB();
  } catch (err) {
    console.error("Database connection error:", err.message);
  }
  next();
});

app.get("/", (req, res) => {
  res.json({ status: "ok", service: "GlowNest API" });
});

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/admin/login", adminLoginLimiter);
app.use("/api/admin", adminRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/orders", orderRoutes);

// ── Global error handler — never leak stack traces in production ───────────────
app.use((err, req, res, _next) => {
  const isDev = process.env.NODE_ENV !== "production";
  console.error("[Error]", err);
  res.status(err.status || 500).json({
    message: isDev ? (err.message || "Internal server error") : "Internal server error",
  });
});

const PORT = process.env.PORT || 5000;

// Connect to database
connectDB()
  .then(() => {
    // Only listen when not running as a Vercel serverless function
    if (!process.env.VERCEL) {
      app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
      });
    }
  })
  .catch((error) => {
    console.error("Failed to start server:", error.message);
    if (!process.env.VERCEL) {
      process.exit(1);
    }
  });

// Export for Vercel serverless
module.exports = app;
