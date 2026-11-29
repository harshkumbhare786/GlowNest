const nodemailer = require("nodemailer");

/**
 * Creates a transporter for sending emails
 */
function createTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    throw new Error("SMTP credentials are not configured in environment variables");
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number.parseInt(SMTP_PORT || "587", 10),
    secure: false, // true for 465, false for other ports
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
}

/**
 * Sends order confirmation email with invoice PDF
 * @param {Object} options - Email options
 * @param {string} options.to - Customer email
 * @param {string} options.customerName - Customer name
 * @param {string} options.orderId - Order ID
 * @param {number} options.total - Order total
 * @param {string} options.invoicePath - Path to invoice PDF
 * @returns {Promise<void>}
 */
async function sendOrderConfirmationEmail({ to, customerName, orderId, total, invoicePath }) {
  try {
    const transporter = createTransporter();
    const fromEmail = process.env.SMTP_FROM || `GlowNest <${process.env.SMTP_USER}>`;

    const mailOptions = {
      from: fromEmail,
      to,
      subject: `Order Confirmation - ${orderId} | GlowNest`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #254C3A 0%, #1a3729 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
            .header h1 { margin: 0; font-size: 28px; }
            .content { background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; }
            .order-details { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .order-details h2 { margin-top: 0; color: #254C3A; }
            .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e0e0e0; }
            .detail-row:last-child { border-bottom: none; }
            .total { font-size: 20px; font-weight: bold; color: #254C3A; }
            .button { display: inline-block; background: #254C3A; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✨ GlowNest</h1>
              <p>Thank you for your order!</p>
            </div>
            <div class="content">
              <p>Dear ${customerName},</p>
              <p>Your order has been successfully placed and payment received. We're excited to get your products ready!</p>
              
              <div class="order-details">
                <h2>Order Details</h2>
                <div class="detail-row">
                  <span>Order ID:</span>
                  <span><strong>${orderId}</strong></span>
                </div>
                <div class="detail-row">
                  <span>Total Amount:</span>
                  <span class="total">₹${total.toFixed(0)}</span>
                </div>
              </div>

              <p>Your invoice is attached to this email. Please keep it for your records.</p>
              
              <p>We'll send you another email once your order is shipped with tracking details.</p>
              
              <p style="margin-top: 30px;">If you have any questions, feel free to reach out to us.</p>
              
              <p>Thank you for choosing GlowNest!</p>
              
              <p style="margin-top: 30px;">
                Best regards,<br>
                <strong>The GlowNest Team</strong>
              </p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} GlowNest. All rights reserved.</p>
              <p>Premium Skincare & Beauty Products</p>
            </div>
          </div>
        </body>
        </html>
      `,
      attachments: [
        {
          filename: `Invoice-${orderId}.pdf`,
          path: invoicePath,
        },
      ],
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Order confirmation email sent to ${to}: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error("Error sending order confirmation email:", error);
    throw error;
  }
}

module.exports = { sendOrderConfirmationEmail };
