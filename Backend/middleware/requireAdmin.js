/**
 * Role gate — must run AFTER `protect` (which sets req.user from the JWT).
 * Usage: router.get("/route", protect, adminOnly, handler)
 */
function adminOnly(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Access denied. Admin role required." });
  }
  return next();
}

module.exports = { adminOnly, requireAdmin: adminOnly };
