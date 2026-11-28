const express = require("express");
const { uploadBufferToCloudinary } = require("../config/cloudinary");
const { protect } = require("../middleware/authMiddleware");
const { handleImageUpload } = require("../middleware/uploadMiddleware");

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

module.exports = router;
