const express = require("express");
const {
  register,
  login,
  googleAuth,
  getMe,
  updateMe,
  uploadAvatar,
  removeAvatar,
  forgotPassword,
  verifyResetOtp,
  resetPassword,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const { handleImageUpload } = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/google", googleAuth);
router.post("/forgot-password", forgotPassword);
router.post("/verify-reset-otp", verifyResetOtp);
router.post("/reset-password", resetPassword);
router.get("/me", protect, getMe);
router.patch("/me", protect, updateMe);
router.post("/avatar", protect, handleImageUpload("avatar"), uploadAvatar);
router.delete("/avatar", protect, removeAvatar);

module.exports = router;
