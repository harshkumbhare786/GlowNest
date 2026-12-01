const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const { requireAuth } = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/requireAdmin");
const { uploadSingle } = require("../middleware/uploadMiddleware");

// Public routes
router.get("/", productController.getAllProducts);
router.get("/:id", productController.getProductById);
router.get("/slug/:slug", productController.getProductBySlug);

// Admin-only routes
router.post("/", requireAuth, requireAdmin, productController.createProduct);
router.put("/:id", requireAuth, requireAdmin, productController.updateProduct);
router.delete("/:id", requireAuth, requireAdmin, productController.deleteProduct);
router.post("/bulk", requireAuth, requireAdmin, productController.bulkCreateProducts);
router.post("/upload-image", requireAuth, requireAdmin, uploadSingle, productController.uploadProductImage);

module.exports = router;
