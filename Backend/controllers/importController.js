const Product = require("../models/Product");
const { scrapeProducts, ALLOWED_DOMAINS } = require("../services/productScraperService");
const { downloadAndUploadMultipleImages } = require("../services/imageDownloadService");
const { parseProductFile, generateTemplate } = require("../services/csvImportService");
const XLSX = require("xlsx");

// @route   POST /api/import/scrape
// @desc    Scrape products from URL
// @access  Private/Admin
exports.scrapeFromUrl = async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ message: "URL is required" });
    }

    // Scrape products
    const products = await scrapeProducts(url);

    res.json({
      success: true,
      message: `Successfully extracted ${products.length} product(s)`,
      products,
      allowedDomains: ALLOWED_DOMAINS,
    });
  } catch (error) {
    console.error("Scrape error:", error);
    res.status(400).json({
      success: false,
      message: error.message || "Failed to scrape products",
    });
  }
};

// @route   POST /api/import/upload-images
// @desc    Download images from URLs and upload to Cloudinary
// @access  Private/Admin
exports.uploadProductImages = async (req, res) => {
  try {
    const { imageUrls, productName } = req.body;

    if (!Array.isArray(imageUrls) || imageUrls.length === 0) {
      return res.status(400).json({ message: "Image URLs array is required" });
    }

    const results = await downloadAndUploadMultipleImages(imageUrls, productName || "product");

    res.json({
      success: true,
      message: `Processed ${results.successfulUrls.length} of ${imageUrls.length} images`,
      successfulUrls: results.successfulUrls,
      failed: results.failed,
    });
  } catch (error) {
    console.error("Image upload error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to upload images",
      error: error.message,
    });
  }
};

// @route   POST /api/import/csv
// @desc    Parse CSV/Excel file
// @access  Private/Admin
exports.parseImportFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const result = parseProductFile(req.file.buffer, req.file.originalname);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.error,
      });
    }

    // Check for duplicate SKUs
    const skus = result.products.map((p) => p.sku.toUpperCase());
    const existingProducts = await Product.find({ sku: { $in: skus } }).select("sku name");

    const duplicates = existingProducts.map((p) => ({
      sku: p.sku,
      name: p.name,
      existingId: p._id.toString(),
    }));

    res.json({
      success: true,
      message: `Parsed ${result.totalRows} product(s) from file`,
      products: result.products,
      duplicates,
      totalRows: result.totalRows,
    });
  } catch (error) {
    console.error("Parse file error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to parse file",
      error: error.message,
    });
  }
};

// @route   GET /api/import/template
// @desc    Download CSV template
// @access  Private/Admin
exports.downloadTemplate = async (req, res) => {
  try {
    const template = generateTemplate();

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(template);

    // Set column widths
    ws["!cols"] = [
      { wch: 30 }, // name
      { wch: 15 }, // category
      { wch: 50 }, // description
      { wch: 15 }, // brand
      { wch: 10 }, // price
      { wch: 15 }, // originalPrice
      { wch: 10 }, // stock
      { wch: 15 }, // sku
      { wch: 25 }, // skinType
      { wch: 40 }, // ingredients
      { wch: 50 }, // benefits
      { wch: 50 }, // usageInstructions
      { wch: 10 }, // status
      { wch: 10 }, // featured
      { wch: 10 }, // bestSeller
      { wch: 8 }, // rating
      { wch: 12 }, // reviewsCount
      { wch: 50 }, // image1
      { wch: 50 }, // image2
      { wch: 50 }, // image3
    ];

    XLSX.utils.book_append_sheet(wb, ws, "Products");

    // Generate buffer
    const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", "attachment; filename=glownest-product-import-template.xlsx");
    res.send(buffer);
  } catch (error) {
    console.error("Template generation error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate template",
      error: error.message,
    });
  }
};

// @route   POST /api/import/bulk-with-images
// @desc    Import products and download/upload their images
// @access  Private/Admin
exports.bulkImportWithImages = async (req, res) => {
  try {
    const { products } = req.body;

    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ message: "Products array is required" });
    }

    const results = {
      success: [],
      failed: [],
      skipped: [],
    };

    for (const productData of products) {
      try {
        // Check for duplicate SKU
        if (productData.sku) {
          const existing = await Product.findOne({ sku: productData.sku.toUpperCase() });
          if (existing) {
            results.skipped.push({
              sku: productData.sku,
              name: productData.name,
              reason: "SKU already exists",
            });
            continue;
          }
        }

        // Download and upload images if provided
        let cloudinaryImages = [];
        if (productData.images && productData.images.length > 0) {
          const imageResults = await downloadAndUploadMultipleImages(
            productData.images,
            productData.name,
          );
          cloudinaryImages = imageResults.successfulUrls;

          if (cloudinaryImages.length === 0 && productData.images.length > 0) {
            // All images failed
            results.failed.push({
              name: productData.name,
              sku: productData.sku,
              reason: "All product images failed to upload",
            });
            continue;
          }
        }

        // Create product
        const product = new Product({
          ...productData,
          images: cloudinaryImages.length > 0 ? cloudinaryImages : productData.images,
          sku: productData.sku?.toUpperCase(),
          price: Number(productData.price),
          originalPrice: Number(productData.originalPrice),
          stock: Number(productData.stock) || 0,
          rating: productData.rating ? Number(productData.rating) : 0,
          reviewsCount: productData.reviewsCount ? Number(productData.reviewsCount) : 0,
          importedAt: new Date(),
        });

        await product.save();

        results.success.push({
          id: product._id.toString(),
          name: product.name,
          sku: product.sku,
          imagesUploaded: cloudinaryImages.length,
        });
      } catch (error) {
        results.failed.push({
          name: productData.name || "Unknown",
          sku: productData.sku || "N/A",
          reason: error.message,
        });
      }
    }

    res.json({
      success: true,
      message: `Import completed: ${results.success.length} succeeded, ${results.failed.length} failed, ${results.skipped.length} skipped`,
      results,
    });
  } catch (error) {
    console.error("Bulk import with images error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to import products",
      error: error.message,
    });
  }
};

// @route   GET /api/import/allowed-domains
// @desc    Get list of allowed scraping domains
// @access  Private/Admin
exports.getAllowedDomains = async (req, res) => {
  res.json({
    allowedDomains: ALLOWED_DOMAINS,
    message: "These domains are permitted for product scraping",
  });
};

module.exports = exports;
