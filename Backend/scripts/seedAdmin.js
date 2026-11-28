/**
 * Promotes the admin Google account to role="admin" in MongoDB.
 *
 * Usage:
 *   node scripts/seedAdmin.js
 *
 * Reads from .env:
 *   ADMIN_EMAIL  - the Google account email to promote (e.g. you@gmail.com)
 *
 * This script is safe to run multiple times.
 */
require("dotenv").config();
const connectDB = require("../config/db");
const User = require("../models/User");

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();

  if (!email) {
    console.error("ADMIN_EMAIL is not set in .env — add it and re-run.");
    process.exit(1);
  }

  await connectDB();

  const user = await User.findOne({ email });
  if (!user) {
    console.error(
      `No account found for ${email}.\n` +
      `Sign in to the storefront with that Google account first, then run this script again.`,
    );
    process.exit(1);
  }

  if (user.role === "admin") {
    console.log(`${email} is already an admin. Nothing to do.`);
  } else {
    user.role = "admin";
    await user.save();
    console.log(`Promoted ${email} (${user.name}) to admin.`);
  }

  console.log("Done. Sign in at /admin/login using this Google account + your ADMIN_ACCESS_KEY.");
  process.exit(0);
}

seedAdmin().catch((error) => {
  console.error("Failed to seed admin:", error.message);
  process.exit(1);
});
