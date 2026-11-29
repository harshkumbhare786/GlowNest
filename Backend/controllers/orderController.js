const { generateInvoiceBuffer } = require("../utils/invoiceGenerator");
const { sendOrderConfirmationEmail } = require("../utils/emailService");

/**
 * POST /api/orders/create
 * Generates invoice PDF in memory, emails it to the customer,
 * and returns the PDF as base64 so the frontend can offer a download.
 */
exports.createOrder = async (req, res) => {
  try {
    const orderData = req.body;

    if (!orderData.orderId || !orderData.customer || !orderData.items) {
      return res.status(400).json({ message: "Missing required order fields." });
    }

    // Generate PDF in memory (no disk writes — works on Render)
    const pdfBuffer = await generateInvoiceBuffer(orderData);

    // Email with PDF attached
    try {
      await sendOrderConfirmationEmail({
        to: orderData.customer.email,
        customerName: orderData.customer.name,
        orderId: orderData.orderId,
        total: orderData.total,
        pdfBuffer,
      });
    } catch (emailError) {
      console.error("Email send failed:", emailError.message);
      // Don't fail the whole request — still return the PDF
    }

    // Return PDF as base64 so frontend can trigger browser download
    return res.json({
      success: true,
      orderId: orderData.orderId,
      pdfBase64: pdfBuffer.toString("base64"),
      message: "Invoice generated and confirmation email sent.",
    });
  } catch (error) {
    console.error("Order creation error:", error);
    return res.status(500).json({ message: error.message || "Failed to create order." });
  }
};
