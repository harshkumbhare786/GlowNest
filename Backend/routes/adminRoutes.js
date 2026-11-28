const express = require("express");
const { adminLogin, getAdminStats, getAdminUsers, updateUserRole } = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/requireAdmin");

const router = express.Router();

// Public – no token needed (but only works for role=admin accounts)
router.post("/login", adminLogin);

// Protected – valid JWT + role=admin required for all routes below
router.get("/stats", protect, adminOnly, getAdminStats);
router.get("/users", protect, adminOnly, getAdminUsers);
router.patch("/users/:id/role", protect, adminOnly, updateUserRole);

module.exports = router;
