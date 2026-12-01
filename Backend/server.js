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
const productRoutes = require("./routes/productRoutes");
const importRoutes = require("./routes/importRoutes");
const settingsRoutes = require("./routes/settingsRoutes");

const app = express();

// ── Security headers ───────────────────────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
}));

// ── CORS — allow known frontend origins and Vercel deployments ─────────────────
const configuredOrigins = [
  process.env.ALLOWED_ORIGINS,
  process.env.CLIENT_ORIGIN,
  process.env.FRONTEND_URL,
]
  .filter(Boolean)
  .flatMap((str) => str.split(","))
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

function isOriginAllowed(origin) {
  if (!origin) return true; // Allow curl, server-to-server, Postman
  const clean = origin.trim().replace(/\/+$/, "");

  // 1. Matches any explicitly configured origin in .env
  if (configuredOrigins.includes(clean)) return true;

  // 2. Allow all local dev hosts on any port (localhost / 127.0.0.1)
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(clean)) return true;

  // 3. Allow all Vercel deployments (production & preview URLs)
  if (/^https:\/\/([a-zA-Z0-9_-]+\.)?vercel\.app$/.test(clean)) return true;

  // 4. Allow Render backend self-origins
  if (/^https:\/\/([a-zA-Z0-9_-]+\.)?onrender\.com$/.test(clean)) return true;

  return false;
}

app.use(
  cors({
    origin(origin, callback) {
      if (isOriginAllowed(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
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
app.use("/api/products", productRoutes);
app.use("/api/import", importRoutes);
app.use("/api/settings", settingsRoutes);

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
