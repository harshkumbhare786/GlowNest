const express = require("express");
const {
  createOrder,
  getMyOrders,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
} = require("../controllers/orderController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/requireAdmin");

const router = express.Router();

// Create order — saves to MongoDB, generates PDF in memory, emails it
router.post("/create", protect, createOrder);

// Get current authenticated user's orders
router.get("/my", protect, getMyOrders);

// Get user orders by userId (self or admin)
router.get("/user/:userId", protect, getUserOrders);

// Admin: list all orders and update order status
router.get("/", protect, adminOnly, getAllOrders);
router.patch("/:orderId/status", protect, adminOnly, updateOrderStatus);

module.exports = router;
