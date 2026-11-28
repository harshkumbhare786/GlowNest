const nodemailer = require("nodemailer");

function getTransporter() {
  const user = (process.env.SMTP_USER || "").trim();
  const pass = (process.env.SMTP_PASS || "").trim().replace(/\s+/g, "");
  const host = (process.env.SMTP_HOST || "smtp.gmail.com").trim();
  const port = Number(process.env.SMTP_PORT || 587);

  if (!user || !pass || user.startsWith("your-") || pass.startsWith("your-")) {
    throw new Error(
      "Email service is not configured. Set SMTP_USER and SMTP_PASS (e.g. a Gmail App Password) in Backend/.env.",
    );
  }

  if (host === "smtp.gmail.com") {
    return nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  });
}

async function sendPasswordResetOtpEmail({ to, name, otp }) {
  const transporter = getTransporter();
  const from = process.env.SMTP_FROM || `GlowNest <${process.env.SMTP_USER}>`;
  const safeName = name || "there";

  await transporter.sendMail({
    from,
    to,
    subject: "Your GlowNest password reset code",
    text: `Hi ${safeName},\n\nYour GlowNest password reset code is: ${otp}\n\nThis code expires in 10 minutes. If you didn't request this, you can safely ignore this email.\n\n— GlowNest`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 480px; margin: 0 auto; padding: 28px; background: #fbf9f4; color: #1f3327; border: 1px solid #e4dfd5; border-radius: 14px;">
        <p style="font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #365944; margin: 0 0 8px;">GlowNest Account Recovery</p>
        <h2 style="font-family: Georgia, serif; font-size: 26px; font-weight: 500; margin: 0 0 12px;">Reset your password</h2>
        <p style="font-size: 14px; line-height: 1.6; color: #4e5f53; margin: 0 0 20px;">
          Hi ${safeName}, use the 6-digit verification code below to reset your GlowNest password. This code expires in <strong>10 minutes</strong>.
        </p>
        <div style="background: #ffffff; border: 1px solid #dcd6ca; border-radius: 10px; padding: 18px; text-align: center; margin-bottom: 20px;">
          <span style="font-size: 32px; font-weight: 700; letter-spacing: 0.28em; color: #1f3327;">${otp}</span>
        </div>
        <p style="font-size: 12px; line-height: 1.5; color: #6e7b72; margin: 0;">
          If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.
        </p>
      </div>
    `,
  });
}

module.exports = { sendPasswordResetOtpEmail };
