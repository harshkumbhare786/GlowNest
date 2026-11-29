const path = require("node:path");
const fs = require("node:fs");
const { generateInvoicePDF } = require("../utils/invoiceGenerator");
const { sendOrderConfirmationEmail } = require("../utils/emailService");

// Ensure invoices directory exists
const invoicesDir = path.join(__dirname, "..", "invoices");
if (!fs.existsSync(invoicesDir)) {
  fs.mkdirSync(invoicesDir, { recursive: true });
}

/**
 * POST /api/orders/create
 * Creates an order, generates invoice PDF, and sends confirmation email
 *
 * Body: {
 *   orderId: string,
 *   customer: { name, email, phone },
 *   address: { house, street, city, state, pin },
 *   items: [{ productId, name, price, quantity }],
 *   subtotal: number,
 *   discount: number,
 *   shipping: number,
 *   total: number,
 *   paymentMethod: string,
 *   createdAt: string
 * }
 */
exports.createOrder = async (req, res) => {
  try {
    const orderData = req.body;

    if (!orderData.orderId || !orderData.customer || !orderData.items) {
      return res.status(400).json({ message: "Missing required order fields." });
    }

    // Generate PDF invoice
    const invoiceFileName = `Invoice-${orderData.orderId}.pdf`;
    const invoicePath = path.join(invoicesDir, invoiceFileName);

    await generateInvoicePDF(orderData, invoicePath);

    // Send confirmation email with invoice
    try {
      await sendOrderConfirmationEmail({
        to: orderData.customer.email,
        customerName: orderData.customer.name,
        orderId: orderData.orderId,
        total: orderData.total,
        invoicePath,
      });
    } catch (emailError) {
      console.error("Failed to send confirmation email:", emailError);
      // Don't fail the order creation if email fails
    }

    return res.json({
      success: true,
      orderId: orderData.orderId,
      invoiceUrl: `/api/orders/invoice/${orderData.orderId}`,
      message: "Order created successfully. Confirmation email sent.",
    });
  } catch (error) {
    console.error("Order creation error:", error);
    return res.status(500).json({ message: error.message || "Failed to create order." });
  }
};

/**
 * GET /api/orders/invoice/:orderId
 * Downloads the invoice PDF for an order
 */
exports.downloadInvoice = (req, res) => {
  try {
    const { orderId } = req.params;
    const invoiceFileName = `Invoice-${orderId}.pdf`;
    const invoicePath = path.join(invoicesDir, invoiceFileName);

    if (!fs.existsSync(invoicePath)) {
      return res.status(404).json({ message: "Invoice not found." });
    }

    res.download(invoicePath, invoiceFileName, (err) => {
      if (err) {
        console.error("Error downloading invoice:", err);
        return res.status(500).json({ message: "Failed to download invoice." });
      }
    });
  } catch (error) {
    console.error("Download invoice error:", error);
    return res.status(500).json({ message: error.message || "Failed to download invoice." });
  }
};
