const multer = require("multer");

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter(_req, file, cb) {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(new Error("Only JPG, PNG, WebP, or GIF images are allowed."));
    }
    cb(null, true);
  },
});

function handleImageUpload(fieldName) {
  return (req, res, next) => {
    upload.single(fieldName)(req, res, (err) => {
      if (err) {
        return res.status(400).json({ message: err.message || "Invalid image upload." });
      }
      if (!req.file) {
        return res.status(400).json({ message: "Please select an image file to upload." });
      }
      next();
    });
  };
}

module.exports = { handleImageUpload };
