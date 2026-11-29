const nodemailer = require("nodemailer");

function createTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    throw new Error("SMTP credentials are not configured in environment variables");
  }
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number.parseInt(SMTP_PORT || "587", 10),
    secure: false,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    tls: { rejectUnauthorized: false },
  });
}

/**
 * Sends order confirmation email with invoice PDF buffer attached
 */
async function sendOrderConfirmationEmail({ to, customerName, orderId, total, pdfBuffer }) {
  const transporter = createTransporter();
  const fromEmail = process.env.SMTP_FROM || `GlowNest <${process.env.SMTP_USER}>`;

  await transporter.sendMail({
    from: fromEmail,
    to,
    subject: `Order Confirmed ✓ ${orderId} | GlowNest`,
    html: `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  body{font-family:Arial,sans-serif;background:#f5f5f0;margin:0;padding:0}
  .wrap{max-width:600px;margin:40px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.08)}
  .header{background:#254C3A;color:#fff;padding:36px 40px;text-align:center}
  .header h1{margin:0;font-size:28px;letter-spacing:2px}
  .header p{margin:8px 0 0;opacity:.8;font-size:14px}
  .body{padding:36px 40px}
  .check{display:inline-block;background:#e8f5e9;color:#254C3A;border-radius:50%;width:56px;height:56px;line-height:56px;font-size:28px;text-align:center;margin-bottom:16px}
  h2{color:#254C3A;margin:0 0 8px}
  p{color:#555;line-height:1.6;margin:0 0 16px}
  .box{background:#f8f9f5;border:1px solid #e0e8e4;border-radius:8px;padding:20px 24px;margin:20px 0}
  .row{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #eee;font-size:14px;color:#444}
  .row:last-child{border-bottom:none;font-weight:bold;color:#254C3A;font-size:16px;padding-top:12px}
  .footer{text-align:center;padding:24px;color:#999;font-size:12px;border-top:1px solid #eee}
</style>
</head>
<body>
<div class="wrap">
  <div class="header">
    <h1>✨ GLOWNEST</h1>
    <p>Premium Skincare & Beauty</p>
  </div>
  <div class="body">
    <div class="check">✓</div>
    <h2>Order Confirmed!</h2>
    <p>Hi ${customerName}, your payment was successful and your order is confirmed. Your invoice is attached to this email.</p>
    <div class="box">
      <div class="row"><span>Order ID</span><span>${orderId}</span></div>
      <div class="row"><span>Total Paid</span><span>₹${total.toFixed(0)}</span></div>
    </div>
    <p>We'll notify you once your order is shipped. If you have any questions, reply to this email.</p>
    <p style="margin-top:24px">Thank you for choosing GlowNest! 🌿</p>
  </div>
  <div class="footer">© ${new Date().getFullYear()} GlowNest. All rights reserved.</div>
</div>
</body>
</html>`,
    attachments: [
      {
        filename: `Invoice-${orderId}.pdf`,
        content: pdfBuffer,
        contentType: "application/pdf",
      },
    ],
  });

  console.log(`Confirmation email sent to ${to}`);
}

module.exports = { sendOrderConfirmationEmail };
