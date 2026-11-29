const express = require("express");
const { createOrder } = require("../controllers/orderController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Create order — generates PDF in memory, emails it, returns base64 PDF
router.post("/create", protect, createOrder);

module.exports = router;
