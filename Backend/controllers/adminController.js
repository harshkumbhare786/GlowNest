const jwt = require("jsonwebtoken");
const crypto = require("node:crypto");
const User = require("../models/User");

function signToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not configured.");
  return jwt.sign({ id: user._id.toString(), role: user.role }, secret, { expiresIn: "7d" });
}

/**
 * Verifies a Firebase Google idToken by calling the Firebase REST API.
 * Returns the verified { uid, email, name, avatar } or throws.
 */
async function verifyFirebaseIdToken(idToken) {
  const apiKey = process.env.FIREBASE_API_KEY;
  if (!apiKey) throw new Error("FIREBASE_API_KEY is not configured on the server.");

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
    throw new Error(data?.error?.message || "Invalid Google token. Please sign in with Google again.");
  }

  const fbUser = data.users[0];
  if (!fbUser.email) throw new Error("Google account did not return an email address.");

  return {
    uid: fbUser.localId,
    email: fbUser.email.toLowerCase(),
    name: fbUser.displayName || fbUser.email.split("@")[0],
    avatar: fbUser.photoUrl || undefined,
  };
}

/**
 * POST /api/admin/login
 *
 * Two-factor admin authentication:
 *   1. Google identity — Firebase idToken proves who you are
 *   2. ADMIN_ACCESS_KEY — secret from .env proves you are authorised
 *
 * Body: { idToken: string, accessKey: string }
 */
exports.adminLogin = async (req, res) => {
  try {
    const idToken = String(req.body?.idToken || "").trim();
    const accessKey = String(req.body?.accessKey || "").trim();

    if (!idToken) {
      return res.status(400).json({ message: "Google sign-in is required. Please complete Google verification." });
    }
    if (!accessKey) {
      return res.status(400).json({ message: "Admin access key is required." });
    }

    // 1. Verify ADMIN_ACCESS_KEY against .env — use timing-safe comparison to prevent timing attacks
    const expectedKey = process.env.ADMIN_ACCESS_KEY;
    if (!expectedKey) {
      return res.status(500).json({ message: "ADMIN_ACCESS_KEY is not configured on the server." });
    }

    // Pad both strings to same length before comparing to prevent length-based timing leaks
    const aKey = Buffer.from(accessKey.padEnd(128, "\0"));
    const eKey = Buffer.from(expectedKey.padEnd(128, "\0"));
    const keyMatch =
      aKey.length === eKey.length && crypto.timingSafeEqual(aKey, eKey) && accessKey === expectedKey;
    if (!keyMatch) {
      return res.status(401).json({ message: "Invalid admin access key." });
    }

    // 2. Verify Google idToken with Firebase
    let googleProfile;
    try {
      googleProfile = await verifyFirebaseIdToken(idToken);
    } catch (err) {
      return res.status(401).json({ message: err.message || "Google verification failed." });
    }

    // 3. Find the user in DB and confirm admin role
    const user = await User.findOne({ email: googleProfile.email });
    if (!user) {
      return res.status(403).json({
        message: `No account found for ${googleProfile.email}. Contact the site owner to get admin access.`,
      });
    }
    if (user.role !== "admin") {
      return res.status(403).json({
        message: "Your Google account does not have admin access.",
      });
    }

    // Update avatar from Google if not already set
    if (googleProfile.avatar && !user.avatar) {
      user.avatar = googleProfile.avatar;
      await user.save();
    }

    const token = signToken(user);
    return res.json({
      token,
      admin: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar || null,
        avatarInitials: user.name
          .split(" ")
          .map((w) => w[0]?.toUpperCase() ?? "")
          .slice(0, 2)
          .join(""),
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);
    return res.status(500).json({ message: error.message || "Admin sign in failed." });
  }
};

/**
 * GET /api/admin/stats
 */
exports.getAdminStats = async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [totalUsers, totalAdmins, newThisMonth] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "admin" }),
      User.countDocuments({ createdAt: { $gte: startOfMonth } }),
    ]);

    return res.json({
      totalUsers,
      totalAdmins,
      totalCustomers: totalUsers - totalAdmins,
      newThisMonth,
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return res.status(500).json({ message: error.message || "Could not fetch stats." });
  }
};

/**
 * GET /api/admin/users?page=1&limit=20&role=customer&search=
 */
exports.getAdminUsers = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const role = req.query.role ? String(req.query.role) : undefined;
    const search = String(req.query.search || "").trim();

    const filter = {};
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("-password -resetOtpHash -resetOtpExpiresAt -resetOtpAttempts")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    return res.json({
      users: users.map((u) => ({
        id: u._id.toString(),
        name: u.name,
        email: u.email,
        phone: u.phone || "",
        role: u.role,
        provider: u.provider,
        avatar: u.avatar || null,
        createdAt: u.createdAt,
        updatedAt: u.updatedAt,
      })),
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("Admin users list error:", error);
    return res.status(500).json({ message: error.message || "Could not fetch users." });
  }
};

/**
 * PATCH /api/admin/users/:id/role
 */
exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const newRole = String(req.body?.role || "");

    if (!["admin", "customer"].includes(newRole)) {
      return res.status(400).json({ message: "Role must be 'admin' or 'customer'." });
    }
    if (req.user._id.toString() === id && newRole !== "admin") {
      return res.status(400).json({ message: "You cannot remove your own admin role." });
    }

    const user = await User.findByIdAndUpdate(id, { role: newRole }, { new: true });
    if (!user) return res.status(404).json({ message: "User not found." });

    return res.json({ id: user._id.toString(), name: user.name, email: user.email, role: user.role });
  } catch (error) {
    console.error("Update user role error:", error);
    return res.status(500).json({ message: error.message || "Could not update role." });
  }
};
