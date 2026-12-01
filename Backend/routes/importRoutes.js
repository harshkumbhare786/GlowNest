const express = require("express");
const router = express.Router();
const importController = require("../controllers/importController");
const { requireAuth } = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/requireAdmin");
const { uploadSingle } = require("../middleware/uploadMiddleware");

// All import routes require admin authentication
router.use(requireAuth);
router.use(requireAdmin);

// Scraping routes
router.get("/allowed-domains", importController.getAllowedDomains);
router.post("/scrape", importController.scrapeFromUrl);
router.post("/upload-images", importController.uploadProductImages);

// CSV/Excel import routes
router.post("/csv", uploadSingle, importController.parseImportFile);
router.get("/template", importController.downloadTemplate);

// Bulk import with image processing
router.post("/bulk-with-images", importController.bulkImportWithImages);

module.exports = router;
