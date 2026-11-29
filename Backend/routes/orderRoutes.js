const express = require("express");
const { createOrder, downloadInvoice } = require("../controllers/orderController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Create order with invoice generation and email
router.post("/create", protect, createOrder);

// Download invoice PDF
router.get("/invoice/:orderId", downloadInvoice);

module.exports = router;
