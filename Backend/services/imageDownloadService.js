const axios = require("axios");
const { uploadBufferToCloudinary } = require("../config/cloudinary");

/**
 * Download image from URL and upload to Cloudinary
 * @param {string} imageUrl - URL of the image to download
 * @param {string} productName - Product name for folder organization
 * @returns {Promise<string>} - Cloudinary secure URL
 */
async function downloadAndUploadImage(imageUrl, productName = "product") {
  try {
    // Validate URL
    const url = new URL(imageUrl);
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      throw new Error("Invalid image URL protocol");
    }

    // Download image
    const response = await axios.get(imageUrl, {
      responseType: "arraybuffer",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
      timeout: 30000,
      maxContentLength: 10 * 1024 * 1024, // 10MB max
    });

    // Check content type
    const contentType = response.headers["content-type"];
    if (!contentType || !contentType.startsWith("image/")) {
      throw new Error("URL does not point to an image");
    }

    // Upload to Cloudinary
    const buffer = Buffer.from(response.data);
    const folderName = productName.substring(0, 30).replace(/[^a-zA-Z0-9]/g, "-").toLowerCase();

    const result = await uploadBufferToCloudinary(buffer, {
      folder: `glownest/products/${folderName}`,
      transformation: [
        {
          width: 800,
          height: 1000,
          crop: "limit",
          quality: "auto",
          fetch_format: "auto",
        },
      ],
    });

    return {
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error) {
    console.error("Image download/upload error:", error.message);
    return {
      success: false,
      error: error.message,
      originalUrl: imageUrl,
    };
  }
}

/**
 * Download and upload multiple images
 * @param {string[]} imageUrls - Array of image URLs
 * @param {string} productName - Product name for folder organization
 * @returns {Promise<Object>} - Results with successful and failed uploads
 */
async function downloadAndUploadMultipleImages(imageUrls, productName = "product") {
  if (!Array.isArray(imageUrls) || imageUrls.length === 0) {
    return { successfulUrls: [], failed: [] };
  }

  // Limit to 5 images maximum
  const urls = imageUrls.slice(0, 5);
  const results = {
    successfulUrls: [],
    failed: [],
  };

  // Process images sequentially to avoid rate limiting
  for (const imageUrl of urls) {
    try {
      const result = await downloadAndUploadImage(imageUrl, productName);
      if (result.success) {
        results.successfulUrls.push(result.url);
      } else {
        results.failed.push({
          originalUrl: imageUrl,
          error: result.error,
        });
      }
      // Small delay to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 500));
    } catch (error) {
      results.failed.push({
        originalUrl: imageUrl,
        error: error.message,
      });
    }
  }

  return results;
}

module.exports = {
  downloadAndUploadImage,
  downloadAndUploadMultipleImages,
};
