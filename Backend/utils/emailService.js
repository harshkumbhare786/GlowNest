const nodemailer = require("nodemailer");
const { Resend } = require("resend");

// Initialize Resend if API key is provided
let resendClient = null;
if (process.env.RESEND_API_KEY) {
  resendClient = new Resend(process.env.RESEND_API_KEY);
}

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
 * Send email using Resend (preferred) or fallback to SMTP
 */
async function sendEmailWithFallback({ to, subject, html, attachments = [] }) {
  const fromEmail = process.env.SMTP_FROM || process.env.SMTP_USER || "noreply@glownest.com";
  
  // Try Resend first if available
  if (resendClient && process.env.RESEND_API_KEY) {
    try {
      console.log("Attempting to send email via Resend to:", to);
      
      const emailData = {
        from: fromEmail,
        to: [to],
        subject,
        html,
      };

      // Add attachments if provided
      if (attachments.length > 0) {
        emailData.attachments = attachments.map((att) => ({
          filename: att.filename,
          content: att.content.toString("base64"),
        }));
      }

      const result = await resendClient.emails.send(emailData);
      console.log("✅ Email sent successfully via Resend:", result.id);
      return { success: true, provider: "resend", id: result.id };
    } catch (error) {
      console.warn("⚠️ Resend failed, falling back to SMTP:", error.message);
    }
  }

  // Fallback to SMTP
  try {
    console.log("Attempting to send email via SMTP to:", to);
    const transporter = createTransporter();
    
    const mailOptions = {
      from: fromEmail,
      to,
      subject,
      html,
      attachments,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("✅ Email sent successfully via SMTP:", info.messageId);
    return { success: true, provider: "smtp", messageId: info.messageId };
  } catch (error) {
    console.error("❌ SMTP also failed:", error.message);
    throw error;
  }
}

/**
 * Sends order confirmation email with invoice PDF buffer attached
 */
async function sendOrderConfirmationEmail({ to, customerName, orderId, orderDate, paymentMethod, status, total, items, shippingAddress, pdfBuffer }) {
  const fromEmail = process.env.SMTP_FROM || `GlowNest <${process.env.SMTP_USER}>`;

  // Format items for email display
  const itemsHtml = items.map(item => `
    <tr>
      <td style="padding:12px 16px;border-bottom:1px solid #f0f0f0;font-size:14px;color:#333">${item.name}</td>
      <td style="padding:12px 16px;border-bottom:1px solid #f0f0f0;text-align:center;font-size:14px;color:#666">${item.quantity}</td>
      <td style="padding:12px 16px;border-bottom:1px solid #f0f0f0;text-align:right;font-size:14px;color:#333;font-weight:600">₹${item.price}</td>
    </tr>
  `).join('');

  const formattedDate = new Date(orderDate).toLocaleDateString('en-IN', { 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  });

  const htmlContent = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;background:#f5f5f5;padding:20px}
  .container{max-width:600px;margin:0 auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.08)}
  .header{background:linear-gradient(135deg,#1e3a2f 0%,#254C3A 100%);color:#fff;padding:40px 30px;text-align:center;position:relative}
  .header h1{font-size:24px;font-weight:700;letter-spacing:3px;margin-bottom:4px}
  .header-badge{position:absolute;top:20px;right:20px;background:rgba(255,255,255,.2);padding:4px 12px;border-radius:20px;font-size:11px;text-transform:uppercase;letter-spacing:1px}
  .success-box{background:#254C3A;margin:30px;padding:30px;border-radius:8px;text-align:center;color:#fff}
  .success-icon{display:inline-flex;align-items:center;justify-content:center;width:60px;height:60px;background:#4caf50;border-radius:50%;margin-bottom:16px}
  .success-icon svg{width:32px;height:32px;fill:#fff}
  .success-box h2{font-size:22px;margin-bottom:8px}
  .success-box p{font-size:14px;opacity:.9;line-height:1.5}
  .info-grid{display:grid;grid-template-columns:1fr 1fr;gap:20px;padding:0 30px;margin-bottom:20px}
  .info-card{background:#f8f9fa;border-left:3px solid #254C3A;padding:16px;border-radius:4px}
  .info-label{font-size:11px;text-transform:uppercase;color:#666;font-weight:600;letter-spacing:.5px;margin-bottom:6px}
  .info-value{font-size:15px;color:#254C3A;font-weight:700}
  .tracking-box{background:#fff4e5;border:1px solid #ffd54f;border-radius:6px;padding:14px 20px;margin:20px 30px;font-size:13px;color:#333}
  .section-title{padding:0 30px;margin:30px 0 16px;font-size:16px;color:#254C3A;font-weight:700;display:flex;align-items:center}
  .section-title svg{width:18px;height:18px;margin-right:8px;fill:#254C3A}
  .order-table{width:calc(100% - 60px);margin:0 30px 30px;border-collapse:collapse;border:1px solid #e0e0e0;border-radius:6px;overflow:hidden}
  .order-table thead{background:#f5f5f5}
  .order-table th{padding:12px 16px;text-align:left;font-size:12px;text-transform:uppercase;color:#666;font-weight:600;letter-spacing:.5px}
  .order-table th:last-child{text-align:right}
  .order-table tfoot{background:#f9f9f9;border-top:2px solid #254C3A}
  .order-table tfoot td{padding:14px 16px;font-size:16px;font-weight:700;color:#254C3A}
  .address-box{background:#f8f9fa;border:1px solid #e0e0e0;border-radius:6px;padding:18px 20px;margin:0 30px 30px;font-size:14px;color:#333;line-height:1.6}
  .address-box strong{display:block;color:#254C3A;margin-bottom:6px}
  .cta-button{display:inline-block;background:#254C3A;color:#fff;text-decoration:none;padding:14px 32px;border-radius:6px;font-weight:600;font-size:14px;margin:10px 30px 30px;text-align:center}
  .footer{background:#f5f5f5;padding:24px 30px;text-align:center;border-top:1px solid #e0e0e0}
  .footer p{font-size:12px;color:#666;line-height:1.6;margin-bottom:8px}
  .footer-links{margin-top:12px}
  .footer-links a{color:#254C3A;text-decoration:none;font-size:12px;margin:0 8px}
  @media(max-width:600px){
    .info-grid{grid-template-columns:1fr}
    body{padding:0}
  }
</style>
</head>
<body>
<div class="container">
  <div class="header">
    <span class="header-badge">Order Receipt</span>
    <h1>✨ GLOWNEST</h1>
    <p style="margin-top:4px;opacity:.85;font-size:13px">Premium Skincare & Beauty</p>
  </div>

  <div class="success-box">
    <div class="success-icon">
      <svg viewBox="0 0 24 24"><path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z"/></svg>
    </div>
    <h2>Payment Successful!</h2>
    <p>Hi ${customerName}, your order has been confirmed and is being processed.<br>Thank you for shopping with GlowNest! 🌿</p>
  </div>

  <div class="info-grid">
    <div class="info-card">
      <div class="info-label">Order ID</div>
      <div class="info-value">#${orderId}</div>
    </div>
    <div class="info-card">
      <div class="info-label">Order Date</div>
      <div class="info-value">${formattedDate}</div>
    </div>
    <div class="info-card">
      <div class="info-label">Payment</div>
      <div class="info-value">${paymentMethod}</div>
    </div>
    <div class="info-card">
      <div class="info-label">Status</div>
      <div class="info-value">${status}</div>
    </div>
  </div>

  <div class="tracking-box">
    📄 <strong>Invoice attached</strong> — Your invoice PDF is attached to this email. You can also download it anytime from your Orders page.
  </div>

  <div class="section-title">
    <svg viewBox="0 0 24 24"><path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/></svg>
    Order Items
  </div>

  <table class="order-table">
    <thead>
      <tr>
        <th>Item</th>
        <th style="text-align:center">Qty</th>
        <th style="text-align:right">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${itemsHtml}
    </tbody>
    <tfoot>
      <tr>
        <td colspan="2">Total Paid</td>
        <td style="text-align:right">₹${total}</td>
      </tr>
    </tfoot>
  </table>

  <div class="section-title">
    <svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
    Delivery Address
  </div>

  <div class="address-box">
    <strong>${shippingAddress.name}</strong>
    ${shippingAddress.address}<br>
    ${shippingAddress.city}, ${shippingAddress.state} - ${shippingAddress.pincode}<br>
    📞 ${shippingAddress.phone}
  </div>

  <a href="https://glow-nest-phi.vercel.app/account" class="cta-button">📦 View My Orders</a>

  <div class="footer">
    <p><strong>GlowNest</strong> | Premium Skincare & Beauty</p>
    <p>Need help? Reply to this email or contact us at ${process.env.SMTP_USER}</p>
    <div class="footer-links">
      <a href="https://glow-nest-phi.vercel.app">Visit Store</a> • 
      <a href="https://glow-nest-phi.vercel.app/account">My Orders</a> • 
      <a href="https://glow-nest-phi.vercel.app/about">About Us</a>
    </div>
    <p style="margin-top:16px;font-size:11px;color:#999">© ${new Date().getFullYear()} GlowNest. All rights reserved.</p>
  </div>
</div>
</body>
</html>`;

  try {
    const result = await sendEmailWithFallback({
      to,
      subject: `✅ Payment Successful - Order #${orderId} Confirmed | GlowNest`,
      html: htmlContent,
      attachments: [
        {
          filename: `GlowNest-Invoice-${orderId}.pdf`,
          content: pdfBuffer,
          contentType: "application/pdf",
        },
      ],
    });

    console.log(`✅ Order confirmation email sent to ${to} via ${result.provider}`);
    return result;
  } catch (error) {
    console.error(`❌ Failed to send order confirmation email to ${to}:`, error.message);
    throw error;
  }
}
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;background:#f5f5f5;padding:20px}
  .container{max-width:600px;margin:0 auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.08)}
  .header{background:linear-gradient(135deg,#1e3a2f 0%,#254C3A 100%);color:#fff;padding:40px 30px;text-align:center;position:relative}
  .header h1{font-size:24px;font-weight:700;letter-spacing:3px;margin-bottom:4px}
  .header-badge{position:absolute;top:20px;right:20px;background:rgba(255,255,255,.2);padding:4px 12px;border-radius:20px;font-size:11px;text-transform:uppercase;letter-spacing:1px}
  .success-box{background:#254C3A;margin:30px;padding:30px;border-radius:8px;text-align:center;color:#fff}
  .success-icon{display:inline-flex;align-items:center;justify-content:center;width:60px;height:60px;background:#4caf50;border-radius:50%;margin-bottom:16px}
  .success-icon svg{width:32px;height:32px;fill:#fff}
  .success-box h2{font-size:22px;margin-bottom:8px}
  .success-box p{font-size:14px;opacity:.9;line-height:1.5}
  .info-grid{display:grid;grid-template-columns:1fr 1fr;gap:20px;padding:0 30px;margin-bottom:20px}
  .info-card{background:#f8f9fa;border-left:3px solid #254C3A;padding:16px;border-radius:4px}
  .info-label{font-size:11px;text-transform:uppercase;color:#666;font-weight:600;letter-spacing:.5px;margin-bottom:6px}
  .info-value{font-size:15px;color:#254C3A;font-weight:700}
  .tracking-box{background:#fff4e5;border:1px solid #ffd54f;border-radius:6px;padding:14px 20px;margin:20px 30px;font-size:13px;color:#333}
  .section-title{padding:0 30px;margin:30px 0 16px;font-size:16px;color:#254C3A;font-weight:700;display:flex;align-items:center}
  .section-title svg{width:18px;height:18px;margin-right:8px;fill:#254C3A}
  .order-table{width:calc(100% - 60px);margin:0 30px 30px;border-collapse:collapse;border:1px solid #e0e0e0;border-radius:6px;overflow:hidden}
  .order-table thead{background:#f5f5f5}
  .order-table th{padding:12px 16px;text-align:left;font-size:12px;text-transform:uppercase;color:#666;font-weight:600;letter-spacing:.5px}
  .order-table th:last-child{text-align:right}
  .order-table tfoot{background:#f9f9f9;border-top:2px solid #254C3A}
  .order-table tfoot td{padding:14px 16px;font-size:16px;font-weight:700;color:#254C3A}
  .address-box{background:#f8f9fa;border:1px solid #e0e0e0;border-radius:6px;padding:18px 20px;margin:0 30px 30px;font-size:14px;color:#333;line-height:1.6}
  .address-box strong{display:block;color:#254C3A;margin-bottom:6px}
  .cta-button{display:inline-block;background:#254C3A;color:#fff;text-decoration:none;padding:14px 32px;border-radius:6px;font-weight:600;font-size:14px;margin:10px 30px 30px;text-align:center}
  .footer{background:#f5f5f5;padding:24px 30px;text-align:center;border-top:1px solid #e0e0e0}
  .footer p{font-size:12px;color:#666;line-height:1.6;margin-bottom:8px}
  .footer-links{margin-top:12px}
  .footer-links a{color:#254C3A;text-decoration:none;font-size:12px;margin:0 8px}
  @media(max-width:600px){
    .info-grid{grid-template-columns:1fr}
    body{padding:0}
  }
</style>
</head>
<body>
<div class="container">
  <div class="header">
    <span class="header-badge">Order Receipt</span>
    <h1>✨ GLOWNEST</h1>
    <p style="margin-top:4px;opacity:.85;font-size:13px">Premium Skincare & Beauty</p>
  </div>

  <div class="success-box">
    <div class="success-icon">
      <svg viewBox="0 0 24 24"><path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z"/></svg>
    </div>
    <h2>Payment Successful!</h2>
    <p>Hi ${customerName}, your order has been confirmed and is being processed.<br>Thank you for shopping with GlowNest! 🌿</p>
  </div>

  <div class="info-grid">
    <div class="info-card">
      <div class="info-label">Order ID</div>
      <div class="info-value">#${orderId}</div>
    </div>
    <div class="info-card">
      <div class="info-label">Order Date</div>
      <div class="info-value">${formattedDate}</div>
    </div>
    <div class="info-card">
      <div class="info-label">Payment</div>
      <div class="info-value">${paymentMethod}</div>
    </div>
    <div class="info-card">
      <div class="info-label">Status</div>
      <div class="info-value">${status}</div>
    </div>
  </div>

  <div class="tracking-box">
    📄 <strong>Invoice attached</strong> — Your invoice PDF is attached to this email. You can also download it anytime from your Orders page.
  </div>

  <div class="section-title">
    <svg viewBox="0 0 24 24"><path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/></svg>
    Order Items
  </div>

  <table class="order-table">
    <thead>
      <tr>
        <th>Item</th>
        <th style="text-align:center">Qty</th>
        <th style="text-align:right">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${itemsHtml}
    </tbody>
    <tfoot>
      <tr>
        <td colspan="2">Total Paid</td>
        <td style="text-align:right">₹${total}</td>
      </tr>
    </tfoot>
  </table>

  <div class="section-title">
    <svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
    Delivery Address
  </div>

  <div class="address-box">
    <strong>${shippingAddress.name}</strong>
    ${shippingAddress.address}<br>
    ${shippingAddress.city}, ${shippingAddress.state} - ${shippingAddress.pincode}<br>
    📞 ${shippingAddress.phone}
  </div>

  <a href="https://glow-nest-phi.vercel.app/orders" class="cta-button">📦 Track Your Order</a>

  <div class="footer">
    <p><strong>GlowNest</strong> | Premium Skincare & Beauty</p>
    <p>Need help? Reply to this email or contact us at kumbhareharsh786@gmail.com</p>
    <div class="footer-links">
      <a href="https://glow-nest-phi.vercel.app">Visit Store</a> • 
      <a href="https://glow-nest-phi.vercel.app/orders">My Orders</a> • 
      <a href="https://glow-nest-phi.vercel.app/about">About Us</a>
    </div>
    <p style="margin-top:16px;font-size:11px;color:#999">© ${new Date().getFullYear()} GlowNest. All rights reserved.</p>
  </div>
</div>
</body>
</html>`,
    attachments: [
      {
        filename: `GlowNest-Invoice-${orderId}.pdf`,
        content: pdfBuffer,
        contentType: "application/pdf",
      },
    ],
  });

  console.log(`Confirmation email sent to ${to}`);
}

module.exports = { sendOrderConfirmationEmail };
