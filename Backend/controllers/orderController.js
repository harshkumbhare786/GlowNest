const { generateInvoiceBuffer } = require("../utils/invoiceGenerator");
const { sendOrderConfirmationEmail } = require("../utils/emailService");

/**
 * POST /api/orders/create
 * 1. Generates PDF immediately and returns base64 to frontend (fast response)
 * 2. Sends confirmation email in the background (non-blocking)
 */
exports.createOrder = async (req, res) => {
  try {
    const orderData = req.body;

    if (!orderData.orderId || !orderData.customer || !orderData.items) {
      return res.status(400).json({ message: "Missing required order fields." });
    }

    // Generate PDF in memory
    const pdfBuffer = await generateInvoiceBuffer(orderData);

    // Respond immediately with the PDF — don't wait for email
    res.json({
      success: true,
      orderId: orderData.orderId,
      pdfBase64: pdfBuffer.toString("base64"),
      message: "Invoice generated. Confirmation email is being sent.",
    });

    // Send email in the background (after response is already sent)
    sendOrderConfirmationEmail({
      to: orderData.customer.email,
      customerName: orderData.customer.name,
      orderId: orderData.orderId,
      orderDate: orderData.createdAt || new Date().toISOString(),
      paymentMethod: orderData.paymentMethod || 'Razorpay (Online)',
      status: orderData.status || 'Confirmed',
      total: orderData.total,
      items: orderData.items.map(item => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price
      })),
      shippingAddress: {
        name: orderData.customer.name,
        address: `${orderData.address.house}, ${orderData.address.street}`,
        city: orderData.address.city,
        state: orderData.address.state,
        pincode: orderData.address.pincode,
        phone: orderData.customer.phone
      },
      pdfBuffer,
    })
      .then(() => {
        console.log(`✅ Email sent to ${orderData.customer.email} for order ${orderData.orderId}`);
      })
      .catch((err) => {
        console.error(`❌ Email failed for ${orderData.orderId}:`, err.message);
        console.error("SMTP config:", {
          host: process.env.SMTP_HOST,
          port: process.env.SMTP_PORT,
          user: process.env.SMTP_USER,
          hasPass: !!process.env.SMTP_PASS,
        });
      });

  } catch (error) {
    console.error("Order creation error:", error);
    return res.status(500).json({ message: error.message || "Failed to create order." });
  }
};
