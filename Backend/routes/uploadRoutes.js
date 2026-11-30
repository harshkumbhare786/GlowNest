const express = require("express");
const { uploadBufferToCloudinary } = require("../config/cloudinary");
const { protect } = require("../middleware/authMiddleware");
const { handleImageUpload, handleMultipleImageUpload } = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post("/image", protect, handleImageUpload("image"), async (req, res) => {
  try {
    const folder = typeof req.body?.folder === "string" && req.body.folder.trim()
      ? req.body.folder.trim()
      : "glownest/images";
    const result = await uploadBufferToCloudinary(req.file.buffer, { folder });
    return res.status(201).json({
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
    });
  } catch (error) {
    console.error("Image upload error:", error);
    return res.status(500).json({ message: error.message || "Image upload failed." });
  }
});

router.post("/images", protect, handleMultipleImageUpload("images", 10), async (req, res) => {
  try {
    const folder = typeof req.body?.folder === "string" && req.body.folder.trim()
      ? req.body.folder.trim()
      : "glownest/products";

    const uploadPromises = req.files.map((file) =>
      uploadBufferToCloudinary(file.buffer, { folder }),
    );
    const results = await Promise.all(uploadPromises);

    return res.status(201).json({
      images: results.map((result) => ({
        url: result.secure_url,
        publicId: result.public_id,
        width: result.width,
        height: result.height,
      })),
    });
  } catch (error) {
    console.error("Batch image upload error:", error);
    return res.status(500).json({ message: error.message || "Images upload failed." });
  }
});

module.exports = router;
