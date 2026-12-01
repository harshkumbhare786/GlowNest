const axios = require("axios");
const cheerio = require("cheerio");
const { URL } = require("url");

/**
 * Product Scraper Service
 * Extracts product information from e-commerce websites
 */

// Allowed domains for scraping (whitelist)
const ALLOWED_DOMAINS = [
  "nykaa.com",
  "myntra.com",
  "amazon.in",
  "flipkart.com",
  "purplle.com",
  "example.com", // For testing
];

// Validate URL is safe and allowed
function validateUrl(urlString) {
  try {
    const url = new URL(urlString);

    // Only allow HTTPS
    if (url.protocol !== "https:") {
      throw new Error("Only HTTPS URLs are allowed");
    }

    // Check against allowed domains
    const hostname = url.hostname.replace(/^www\./, "");
    const isAllowed = ALLOWED_DOMAINS.some((domain) => hostname.includes(domain));

    if (!isAllowed) {
      throw new Error(
        `Domain ${hostname} is not in the allowed list. Contact admin to add this domain.`,
      );
    }

    // Block internal/private IPs
    if (
      hostname === "localhost" ||
      hostname.startsWith("127.") ||
      hostname.startsWith("192.168.") ||
      hostname.startsWith("10.") ||
      hostname.startsWith("172.")
    ) {
      throw new Error("Internal/private IP addresses are not allowed");
    }

    return { valid: true, url };
  } catch (error) {
    return { valid: false, error: error.message };
  }
}

// Extract JSON-LD structured data
function extractJsonLd($) {
  try {
    const scripts = $('script[type="application/ld+json"]');
    const products = [];

    scripts.each((_, script) => {
      try {
        const data = JSON.parse($(script).html() || "{}");
        if (data["@type"] === "Product" || data["@type"] === "ProductPage") {
          products.push(data);
        }
      } catch (e) {
        // Skip invalid JSON
      }
    });

    return products;
  } catch (error) {
    return [];
  }
}

// Extract product from Open Graph meta tags
function extractOpenGraph($) {
  const og = {};
  $('meta[property^="og:"]').each((_, meta) => {
    const property = $(meta).attr("property")?.replace("og:", "");
    const content = $(meta).attr("content");
    if (property && content) {
      og[property] = content;
    }
  });

  $('meta[property^="product:"]').each((_, meta) => {
    const property = $(meta).attr("property")?.replace("product:", "");
    const content = $(meta).attr("content");
    if (property && content) {
      og[property] = content;
    }
  });

  return og;
}

// Generic product extraction (fallback)
function extractGenericProduct($) {
  const product = {
    name: "",
    price: 0,
    originalPrice: 0,
    images: [],
    description: "",
    category: "Serums", // Default
    skinType: ["Normal"],
    ingredients: [],
    benefits: [],
    brand: "Unknown",
  };

  // Try common selectors for product name
  const nameSelectors = [
    "h1.product-title",
    "h1.product-name",
    "h1[itemprop='name']",
    ".product-title",
    "h1",
  ];
  for (const selector of nameSelectors) {
    const name = $(selector).first().text().trim();
    if (name) {
      product.name = name;
      break;
    }
  }

  // Try to extract price
  const priceSelectors = [
    ".price .current",
    ".product-price",
    "[itemprop='price']",
    ".final-price",
    ".sale-price",
  ];
  for (const selector of priceSelectors) {
    const priceText = $(selector).first().text().trim();
    const priceMatch = priceText.match(/[\d,]+/);
    if (priceMatch) {
      product.price = Number(priceMatch[0].replace(/,/g, ""));
      break;
    }
  }

  // Try to extract original price
  const originalPriceSelectors = [
    ".price .original",
    ".original-price",
    ".list-price",
    ".was-price",
    "s",
    ".strike",
  ];
  for (const selector of originalPriceSelectors) {
    const priceText = $(selector).first().text().trim();
    const priceMatch = priceText.match(/[\d,]+/);
    if (priceMatch) {
      product.originalPrice = Number(priceMatch[0].replace(/,/g, ""));
      break;
    }
  }

  // If no original price, set it same as price
  if (!product.originalPrice || product.originalPrice < product.price) {
    product.originalPrice = product.price;
  }

  // Extract images
  const imageSelectors = [
    ".product-image img",
    ".product-gallery img",
    "[itemprop='image']",
    ".gallery img",
    "img.main-image",
  ];
  const imageSet = new Set();
  imageSelectors.forEach((selector) => {
    $(selector).each((_, img) => {
      const src = $(img).attr("src") || $(img).attr("data-src") || $(img).attr("data-lazy");
      if (src && src.startsWith("http")) {
        imageSet.add(src);
      }
    });
  });
  product.images = Array.from(imageSet).slice(0, 5); // Limit to 5 images

  // Extract description
  const descSelectors = [
    ".product-description",
    "[itemprop='description']",
    ".description",
    "meta[name='description']",
  ];
  for (const selector of descSelectors) {
    let desc = "";
    if (selector.includes("meta")) {
      desc = $(selector).attr("content") || "";
    } else {
      desc = $(selector).first().text().trim();
    }
    if (desc) {
      product.description = desc.substring(0, 500); // Limit length
      break;
    }
  }

  return product;
}

// Map extracted data to GlowNest product schema
function normalizeProduct(rawProduct, sourceUrl) {
  const categories = ["Cleansers", "Serums", "Moisturisers", "Sunscreens", "Face Masks"];
  const skinTypes = ["Oily", "Dry", "Combination", "Sensitive", "Normal"];

  // Detect category from name or description
  let category = "Serums"; // Default
  const text = `${rawProduct.name} ${rawProduct.description}`.toLowerCase();
  if (text.includes("cleanser") || text.includes("face wash") || text.includes("cleansing")) {
    category = "Cleansers";
  } else if (text.includes("serum")) {
    category = "Serums";
  } else if (text.includes("moistur") || text.includes("cream") || text.includes("lotion")) {
    category = "Moisturisers";
  } else if (text.includes("sunscreen") || text.includes("spf") || text.includes("sun protection")) {
    category = "Sunscreens";
  } else if (text.includes("mask")) {
    category = "Face Masks";
  }

  // Detect skin types
  const detectedSkinTypes = [];
  if (text.includes("oily")) detectedSkinTypes.push("Oily");
  if (text.includes("dry")) detectedSkinTypes.push("Dry");
  if (text.includes("combination")) detectedSkinTypes.push("Combination");
  if (text.includes("sensitive")) detectedSkinTypes.push("Sensitive");
  if (detectedSkinTypes.length === 0) detectedSkinTypes.push("Normal");

  // Generate SKU from name
  const sku = `IMP-${rawProduct.name
    .substring(0, 20)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")}-${Date.now().toString().slice(-6)}`;

  return {
    name: rawProduct.name || "Imported Product",
    category,
    description: rawProduct.description || "High-quality skincare product.",
    brand: rawProduct.brand || "GlowNest",
    price: rawProduct.price || 599,
    originalPrice: rawProduct.originalPrice || rawProduct.price || 599,
    images: rawProduct.images.length > 0 ? rawProduct.images : [],
    skinType: detectedSkinTypes,
    ingredients: rawProduct.ingredients || [],
    benefits: rawProduct.benefits || [],
    usageInstructions: "Use as directed on the product label.",
    stock: 0, // Admin should set this
    sku,
    status: "Draft", // Keep as draft until admin reviews
    featured: false,
    bestSeller: false,
    rating: 0, // Don't import competitor ratings
    reviewsCount: 0,
    importSource: sourceUrl,
  };
}

// Main scraping function
async function scrapeProducts(urlString) {
  const validation = validateUrl(urlString);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  try {
    // Fetch the page
    const response = await axios.get(urlString, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
      timeout: 15000,
      maxRedirects: 3,
    });

    const $ = cheerio.load(response.data);

    // Try JSON-LD first
    const jsonLdProducts = extractJsonLd($);
    if (jsonLdProducts.length > 0) {
      return jsonLdProducts.map((p) => {
        const rawProduct = {
          name: p.name || "",
          price: parseFloat(p.offers?.price || p.offers?.[0]?.price || 0),
          originalPrice: parseFloat(p.offers?.highPrice || p.offers?.[0]?.highPrice || 0),
          images: Array.isArray(p.image) ? p.image : p.image ? [p.image] : [],
          description: p.description || "",
          brand: p.brand?.name || p.brand || "",
          ingredients: [],
          benefits: [],
        };
        return normalizeProduct(rawProduct, urlString);
      });
    }

    // Try Open Graph tags
    const og = extractOpenGraph($);
    if (og.title) {
      const rawProduct = {
        name: og.title || "",
        price: parseFloat(og["price:amount"] || og.price || 0),
        originalPrice: 0,
        images: og.image ? [og.image] : [],
        description: og.description || "",
        brand: og.brand || "",
        ingredients: [],
        benefits: [],
      };
      return [normalizeProduct(rawProduct, urlString)];
    }

    // Fallback to generic extraction
    const rawProduct = extractGenericProduct($);
    if (rawProduct.name) {
      return [normalizeProduct(rawProduct, urlString)];
    }

    throw new Error("Could not extract product data from this page. The page structure may not be supported.");
  } catch (error) {
    if (error.response) {
      throw new Error(`Failed to fetch page: ${error.response.status} ${error.response.statusText}`);
    }
    throw error;
  }
}

module.exports = {
  scrapeProducts,
  validateUrl,
  ALLOWED_DOMAINS,
};
