const express = require("express");
const { createOrder, getUserOrders } = require("../controllers/orderController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Create order — generates PDF in memory, emails it, returns base64 PDF
router.post("/create", protect, createOrder);

// Get user orders
router.get("/user/:userId", protect, getUserOrders);

module.exports = router;
