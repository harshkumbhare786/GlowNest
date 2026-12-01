const express = require("express");
const StoreSettings = require("../models/StoreSettings");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/requireAdmin");

const router = express.Router();

const DEFAULT_SHIPPING = {
  enabled: false,
  freeShippingThreshold: 1499,
  standardFee: 99,
};

// Public: get delivery charge settings for storefront (mobile & desktop)
router.get("/shipping", async (_req, res) => {
  try {
    const doc = await StoreSettings.findOne({ key: "default" }).lean();
    res.json({
      shipping: doc?.shipping || DEFAULT_SHIPPING,
    });
  } catch (error) {
    console.error("Get shipping settings error:", error);
    res.status(500).json({ message: "Failed to load shipping settings" });
  }
});

// Admin: update delivery charge settings
router.put("/shipping", protect, adminOnly, async (req, res) => {
  try {
    const { enabled, freeShippingThreshold, standardFee } = req.body || {};

    const nextShipping = {
      enabled: Boolean(enabled),
      freeShippingThreshold: Math.max(0, Number(freeShippingThreshold ?? DEFAULT_SHIPPING.freeShippingThreshold) || 0),
      standardFee: Math.max(0, Number(standardFee ?? DEFAULT_SHIPPING.standardFee) || 0),
    };

    const doc = await StoreSettings.findOneAndUpdate(
      { key: "default" },
      { $set: { key: "default", shipping: nextShipping } },
      { upsert: true, new: true },
    );

    res.json({
      success: true,
      shipping: doc.shipping,
    });
  } catch (error) {
    console.error("Update shipping settings error:", error);
    res.status(500).json({ message: "Failed to update shipping settings" });
  }
});

module.exports = router;
