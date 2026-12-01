const XLSX = require("xlsx");

/**
 * Parse CSV or XLSX file buffer
 * @param {Buffer} buffer - File buffer
 * @param {string} filename - Original filename
 * @returns {Array} - Array of product objects
 */
function parseProductFile(buffer, filename) {
  try {
    // Read workbook from buffer
    const workbook = XLSX.read(buffer, { type: "buffer" });

    // Get first sheet
    const sheetName = workbook.SheetNames[0];
    if (!sheetName) {
      throw new Error("No sheets found in the file");
    }

    const worksheet = workbook.Sheets[sheetName];

    // Convert to JSON
    const rawData = XLSX.utils.sheet_to_json(worksheet);

    if (rawData.length === 0) {
      throw new Error("No data found in the file");
    }

    // Map to product schema
    const products = rawData.map((row, index) => {
      try {
        return mapRowToProduct(row, index + 2); // +2 for Excel row number (1 is header)
      } catch (error) {
        throw new Error(`Row ${index + 2}: ${error.message}`);
      }
    });

    return { success: true, products, totalRows: rawData.length };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Map spreadsheet row to product object
 */
function mapRowToProduct(row, rowNumber) {
  // Required fields validation
  const requiredFields = ["name", "category", "price", "sku"];
  const missingFields = requiredFields.filter((field) => !row[field] && !row[field.toUpperCase()]);

  if (missingFields.length > 0) {
    throw new Error(`Missing required fields: ${missingFields.join(", ")}`);
  }

  // Case-insensitive field access helper
  const getField = (fieldName) => {
    const variations = [
      fieldName,
      fieldName.toLowerCase(),
      fieldName.toUpperCase(),
      fieldName.replace(/([A-Z])/g, "_$1").toUpperCase(),
      fieldName.replace(/([A-Z])/g, " $1").trim(),
    ];

    for (const variant of variations) {
      if (row[variant] !== undefined && row[variant] !== null && row[variant] !== "") {
        return row[variant];
      }
    }
    return null;
  };

  // Extract fields
  const name = getField("name") || getField("productName") || getField("product_name");
  const category = getField("category");
  const price = parseFloat(getField("price") || 0);
  const originalPrice = parseFloat(getField("originalPrice") || getField("original_price") || getField("mrp") || price);
  const sku = getField("sku") || getField("SKU");
  const description = getField("description") || "High-quality skincare product.";
  const brand = getField("brand") || "GlowNest";
  const stock = parseInt(getField("stock") || getField("stockQuantity") || getField("quantity") || 0, 10);

  // Parse images (can be comma-separated URLs or multiple columns)
  const images = [];
  const imageField = getField("images") || getField("image") || getField("image_urls");
  if (imageField) {
    const imageUrls = imageField.split(/[,;\n]/).map((url) => url.trim()).filter((url) => url.startsWith("http"));
    images.push(...imageUrls);
  }

  // Check for image1, image2, image3, etc.
  for (let i = 1; i <= 5; i++) {
    const imgUrl = getField(`image${i}`) || getField(`image_${i}`);
    if (imgUrl && imgUrl.startsWith("http")) {
      images.push(imgUrl.trim());
    }
  }

  // Parse skin types (comma-separated)
  const skinTypeField = getField("skinType") || getField("skin_type") || "Normal";
  const skinTypes = skinTypeField
    .split(/[,;]/)
    .map((s) => s.trim())
    .filter((s) => ["Oily", "Dry", "Combination", "Sensitive", "Normal"].includes(s));

  if (skinTypes.length === 0) {
    skinTypes.push("Normal");
  }

  // Parse ingredients (comma-separated or semicolon-separated)
  const ingredientsField = getField("ingredients") || "";
  const ingredients = ingredientsField
    .split(/[,;]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  // Parse benefits (comma-separated, semicolon-separated, or newline-separated)
  const benefitsField = getField("benefits") || "";
  const benefits = benefitsField
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  // Usage instructions
  const usageInstructions = getField("usageInstructions") || getField("usage") || getField("how_to_use") || "Use as directed on the product label.";

  // Status, featured, bestSeller
  const status = getField("status") || "Draft";
  const featured = ["true", "yes", "1", "y"].includes(String(getField("featured") || "").toLowerCase());
  const bestSeller = ["true", "yes", "1", "y"].includes(String(getField("bestSeller") || getField("best_seller") || "").toLowerCase());

  // Rating and reviews
  const rating = parseFloat(getField("rating") || 0);
  const reviewsCount = parseInt(getField("reviewsCount") || getField("reviews_count") || getField("reviews") || 0, 10);

  // Validate category
  const validCategories = ["Cleansers", "Serums", "Moisturisers", "Sunscreens", "Face Masks"];
  if (!validCategories.includes(category)) {
    throw new Error(`Invalid category: ${category}. Must be one of: ${validCategories.join(", ")}`);
  }

  // Validate price
  if (price <= 0) {
    throw new Error("Price must be greater than 0");
  }

  if (originalPrice < price) {
    throw new Error("Original price cannot be less than selling price");
  }

  return {
    name,
    category,
    description,
    brand,
    price,
    originalPrice,
    images,
    skinType: skinTypes,
    ingredients,
    benefits,
    usageInstructions,
    stock,
    sku: String(sku).toUpperCase(),
    status: validCategories.includes(status) ? status : "Draft",
    featured,
    bestSeller,
    rating: rating >= 0 && rating <= 5 ? rating : 0,
    reviewsCount: reviewsCount >= 0 ? reviewsCount : 0,
  };
}

/**
 * Generate CSV template with sample data
 */
function generateTemplate() {
  const template = [
    {
      name: "Cloud Cleanse Gel Wash",
      category: "Cleansers",
      description: "Gentle daily cleanser for all skin types",
      brand: "GlowNest",
      price: 649,
      originalPrice: 799,
      stock: 50,
      sku: "GN-CLN-001",
      skinType: "Oily, Combination, Normal",
      ingredients: "Green tea, Aloe vera, Glycerin",
      benefits: "Lifts away daily buildup, Leaves skin soft",
      usageInstructions: "Apply to damp face, massage gently, rinse with water",
      status: "Active",
      featured: "no",
      bestSeller: "yes",
      rating: 4.8,
      reviewsCount: 126,
      image1: "https://example.com/image1.jpg",
      image2: "https://example.com/image2.jpg",
      image3: "https://example.com/image3.jpg",
    },
    {
      name: "Dewdrop Vitamin C Serum",
      category: "Serums",
      description: "Brightening serum with Vitamin C and Hyaluronic Acid",
      brand: "GlowNest",
      price: 1099,
      originalPrice: 1299,
      stock: 30,
      sku: "GN-SER-002",
      skinType: "Normal, Combination, Dry",
      ingredients: "Vitamin C, Hyaluronic acid, Licorice root",
      benefits: "Brightens dull skin, Adds dewy finish",
      usageInstructions: "Apply 2-3 drops to clean skin before moisturizer",
      status: "Active",
      featured: "yes",
      bestSeller: "yes",
      rating: 4.9,
      reviewsCount: 218,
      image1: "https://example.com/serum1.jpg",
      image2: "https://example.com/serum2.jpg",
      image3: "",
    },
  ];

  return template;
}

module.exports = {
  parseProductFile,
  generateTemplate,
};
