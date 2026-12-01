const crypto = require("node:crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { deleteFromCloudinary, uploadBufferToCloudinary } = require("../config/cloudinary");
const { sendPasswordResetOtpEmail } = require("../config/mailer");
const User = require("../models/User");

function signToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not configured in Backend/.env");
  }
  return jwt.sign({ id: user._id.toString(), role: user.role }, secret, {
    expiresIn: "7d",
  });
}

async function verifyFirebaseIdToken(idToken) {
  const apiKey = process.env.FIREBASE_API_KEY;
  if (!apiKey) {
    throw new Error("FIREBASE_API_KEY is not configured on the server.");
  }

  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    },
  );

  const data = await response.json();
  if (!response.ok || !Array.isArray(data.users) || data.users.length === 0) {
    throw new Error(data?.error?.message || "Invalid Firebase Google token.");
  }

  const fbUser = data.users[0];
  if (!fbUser.email) {
    throw new Error("Google account did not return an email address.");
  }

  return {
    uid: fbUser.localId,
    email: fbUser.email.toLowerCase(),
    name: fbUser.displayName || fbUser.email.split("@")[0] || "Google User",
    avatar: fbUser.photoUrl || undefined,
  };
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_10_DIGIT_REGEX = /^\d{10}$/;
const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

exports.register = async (req, res) => {
  try {
    const { name, email, phone = "", password } = req.body || {};
    const trimmedName = String(name || "").trim();
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const trimmedPhone = String(phone || "").trim();
    const rawPassword = String(password || "");

    if (trimmedName.length < 2 || trimmedName.length > 60) {
      return res.status(400).json({ message: "Full name must be between 2 and 60 characters." });
    }
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }
    if (!PHONE_10_DIGIT_REGEX.test(trimmedPhone)) {
      return res.status(400).json({ message: "Phone number must be exactly 10 digits." });
    }
    if (!STRONG_PASSWORD_REGEX.test(rawPassword)) {
      return res.status(400).json({
        message: "Password must be at least 8 characters and include uppercase, lowercase, and a number.",
      });
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists. Please sign in instead." });
    }

    const hashedPassword = await bcrypt.hash(rawPassword, 10);
    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      phone: trimmedPhone,
      password: hashedPassword,
      provider: "email",
      role: "customer", // Role must be set to admin explicitly via seed/admin panel
    });

    const token = signToken(user);
    return res.status(201).json({ token, user: user.toClientJSON() });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({ message: error.message || "Registration failed." });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const rawPassword = String(password || "");

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }
    if (rawPassword.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters." });
    }

    const user = await User.findOne({ email: normalizedEmail }).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    if (!user.password) {
      return res.status(400).json({
        message: "This account uses Google Sign-In. Please continue with Google.",
      });
    }

    const isMatch = await bcrypt.compare(String(password), user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Incorrect password. Please try again." });
    }

    const token = signToken(user);
    return res.json({ token, user: user.toClientJSON() });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: error.message || "Sign in failed." });
  }
};

exports.googleAuth = async (req, res) => {
  try {
    const { idToken } = req.body || {};
    if (!idToken) {
      return res.status(400).json({ message: "Firebase Google idToken is required." });
    }

    const fbProfile = await verifyFirebaseIdToken(idToken);
    let user = await User.findOne({ email: fbProfile.email });

    if (user) {
      let updated = false;
      if (!user.firebaseUid) {
        user.firebaseUid = fbProfile.uid;
        updated = true;
      }
      if (fbProfile.avatar && !user.avatar) {
        user.avatar = fbProfile.avatar;
        updated = true;
      }
      if (updated) await user.save();
    } else {
      user = await User.create({
        name: fbProfile.name,
        email: fbProfile.email,
        phone: "",
        provider: "google",
        firebaseUid: fbProfile.uid,
        avatar: fbProfile.avatar,
        role: "customer", // Role must be set to admin explicitly via seed/admin panel
      });
    }

    const token = signToken(user);
    return res.json({ token, user: user.toClientJSON() });
  } catch (error) {
    console.error("Google auth error:", error);
    return res.status(401).json({ message: error.message || "Google authentication failed." });
  }
};

exports.getMe = async (req, res) => {
  return res.json({ user: req.user.toClientJSON() });
};

exports.updateMe = async (req, res) => {
  try {
    const { name, phone, addresses, cart, wishlist } = req.body || {};
    if (typeof name === "string" && name.trim()) {
      req.user.name = name.trim();
    }
    if (typeof phone === "string") {
      req.user.phone = phone.trim();
    }
    if (Array.isArray(addresses)) {
      req.user.addresses = addresses;
    }
    if (Array.isArray(cart)) {
      req.user.cart = cart
        .filter((item) => item && typeof item.productId === "string" && Number(item.quantity) >= 1)
        .map((item) => ({
          productId: item.productId.trim(),
          quantity: Math.max(1, Math.floor(Number(item.quantity))),
        }));
    }
    if (Array.isArray(wishlist)) {
      req.user.wishlist = Array.from(
        new Set(wishlist.filter((id) => typeof id === "string" && id.trim()).map((id) => id.trim())),
      );
    }

    await req.user.save();
    return res.json({ user: req.user.toClientJSON() });
  } catch (error) {
    console.error("Update profile error:", error);
    return res.status(500).json({ message: error.message || "Could not update profile." });
  }
};

exports.uploadAvatar = async (req, res) => {
  try {
    const result = await uploadBufferToCloudinary(req.file.buffer, {
      folder: "glownest/avatars",
      transformation: [
        { width: 512, height: 512, crop: "fill", gravity: "face" },
        { quality: "auto", fetch_format: "auto" },
      ],
    });

    if (req.user.avatarPublicId && req.user.avatarPublicId !== result.public_id) {
      await deleteFromCloudinary(req.user.avatarPublicId);
    }

    req.user.avatar = result.secure_url;
    req.user.avatarPublicId = result.public_id;
    await req.user.save();

    return res.json({ user: req.user.toClientJSON() });
  } catch (error) {
    console.error("Avatar upload error:", error);
    return res.status(500).json({ message: error.message || "Could not upload profile photo." });
  }
};

exports.removeAvatar = async (req, res) => {
  try {
    if (req.user.avatarPublicId) {
      await deleteFromCloudinary(req.user.avatarPublicId);
    }
    req.user.avatar = undefined;
    req.user.avatarPublicId = undefined;
    await req.user.save();

    return res.json({ user: req.user.toClientJSON() });
  } catch (error) {
    console.error("Remove avatar error:", error);
    return res.status(500).json({ message: error.message || "Could not remove profile photo." });
  }
};

const OTP_EXPIRY_MS = 10 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

function hashOtp(otp) {
  return crypto.createHash("sha256").update(String(otp).trim()).digest("hex");
}

function timingSafeEqualHex(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
}

async function validateResetOtpForUser(user, otp) {
  if (!user.resetOtpHash || !user.resetOtpExpiresAt) {
    return { valid: false, status: 400, message: "No active verification code. Please request a new OTP." };
  }
  if (user.resetOtpExpiresAt.getTime() < Date.now()) {
    return { valid: false, status: 400, message: "Verification code has expired. Please request a new OTP." };
  }
  if ((user.resetOtpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
    return { valid: false, status: 429, message: "Too many incorrect attempts. Please request a new OTP." };
  }

  const candidateHash = hashOtp(otp);
  if (!timingSafeEqualHex(user.resetOtpHash, candidateHash)) {
    user.resetOtpAttempts = (user.resetOtpAttempts || 0) + 1;
    await user.save();
    const remaining = Math.max(0, MAX_OTP_ATTEMPTS - user.resetOtpAttempts);
    return {
      valid: false,
      status: 400,
      message: remaining > 0
        ? `Invalid verification code. ${remaining} attempt(s) remaining.`
        : "Too many incorrect attempts. Please request a new OTP.",
    };
  }

  return { valid: true };
}

exports.forgotPassword = async (req, res) => {
  try {
    const normalizedEmail = String(req.body?.email || "").trim().toLowerCase();
    if (!normalizedEmail) {
      return res.status(400).json({ message: "Email address is required." });
    }

    const user = await User.findOne({ email: normalizedEmail }).select(
      "+resetOtpHash +resetOtpExpiresAt +resetOtpAttempts",
    );

    if (!user) {
      return res.json({
        message: "If an account exists for that email, a 6-digit verification code has been sent.",
      });
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    user.resetOtpHash = hashOtp(otp);
    user.resetOtpExpiresAt = new Date(Date.now() + OTP_EXPIRY_MS);
    user.resetOtpAttempts = 0;
    await user.save();

    try {
      await sendPasswordResetOtpEmail({
        to: user.email,
        name: user.name,
        otp,
      });
    } catch (mailError) {
      user.resetOtpHash = undefined;
      user.resetOtpExpiresAt = undefined;
      user.resetOtpAttempts = 0;
      await user.save();
      throw mailError;
    }

    return res.json({
      message: "If an account exists for that email, a 6-digit verification code has been sent.",
    });
  } catch (error) {
    console.error("Forgot password OTP error:", error);
    return res.status(500).json({ message: error.message || "Could not send verification code." });
  }
};

exports.verifyResetOtp = async (req, res) => {
  try {
    const normalizedEmail = String(req.body?.email || "").trim().toLowerCase();
    const otp = String(req.body?.otp || "").trim();

    if (!normalizedEmail || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({ message: "Enter your email and the 6-digit verification code." });
    }

    const user = await User.findOne({ email: normalizedEmail }).select(
      "+resetOtpHash +resetOtpExpiresAt +resetOtpAttempts",
    );
    if (!user) {
      return res.status(400).json({ message: "Invalid or expired verification code." });
    }

    const check = await validateResetOtpForUser(user, otp);
    if (!check.valid) {
      return res.status(check.status).json({ message: check.message });
    }

    return res.json({ message: "Verification code confirmed." });
  } catch (error) {
    console.error("Verify reset OTP error:", error);
    return res.status(500).json({ message: error.message || "Could not verify code." });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const normalizedEmail = String(req.body?.email || "").trim().toLowerCase();
    const otp = String(req.body?.otp || "").trim();
    const newPassword = req.body?.newPassword;

    if (!normalizedEmail) {
      return res.status(400).json({ message: "Email address is required." });
    }
    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({ message: "A valid 6-digit verification code is required." });
    }
    if (!newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters." });
    }

    const user = await User.findOne({ email: normalizedEmail }).select(
      "+resetOtpHash +resetOtpExpiresAt +resetOtpAttempts",
    );
    if (!user) {
      return res.status(400).json({ message: "Invalid or expired verification code." });
    }

    const check = await validateResetOtpForUser(user, otp);
    if (!check.valid) {
      return res.status(check.status).json({ message: check.message });
    }

    user.password = await bcrypt.hash(String(newPassword), 10);
    user.resetOtpHash = undefined;
    user.resetOtpExpiresAt = undefined;
    user.resetOtpAttempts = 0;
    await user.save();

    return res.json({ message: "Password updated successfully." });
  } catch (error) {
    console.error("Reset password error:", error);
    return res.status(500).json({ message: error.message || "Could not reset password." });
  }
};
