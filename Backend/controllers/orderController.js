const { generateInvoiceBuffer } = require("../utils/invoiceGenerator");
const { sendOrderConfirmationEmail } = require("../utils/emailService");
const Order = require("../models/Order");

/**
 * GET /api/orders/user/:userId
 * Get all orders for a specific user
 */
exports.getUserOrders = async (req, res) => {
  try {
    const { userId } = req.params;

    // Check if user is requesting their own orders or is admin
    if (req.user._id.toString() !== userId && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const orders = await Order.find({ userId })
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({
      success: true,
      orders: orders.map((order) => order.toClientJSON()),
    });
  } catch (error) {
    console.error("Get user orders error:", error);
    res.status(500).json({ message: "Failed to fetch orders", error: error.message });
  }
};

/**
 * POST /api/orders/create
 * 1. Saves order to MongoDB
 * 2. Generates PDF immediately and returns base64 to frontend (fast response)
 * 3. Sends confirmation email in the background (non-blocking)
 */
exports.createOrder = async (req, res) => {
  try {
    const orderData = req.body;

    if (!orderData.orderId || !orderData.customer || !orderData.items) {
      return res.status(400).json({ message: "Missing required order fields." });
    }

    // Check if order already exists
    const existingOrder = await Order.findOne({ orderId: orderData.orderId });
    if (existingOrder) {
      return res.status(400).json({ message: "Order with this ID already exists" });
    }

    // Save order to database
    const order = new Order({
      orderId: orderData.orderId,
      userId: req.user._id, // From protect middleware
      customer: orderData.customer,
      address: orderData.address,
      items: orderData.items,
      subtotal: orderData.subtotal,
      discount: orderData.discount || 0,
      shipping: orderData.shipping || 0,
      total: orderData.total,
      status: orderData.status || "Confirmed",
      paymentMethod: orderData.paymentMethod,
      paymentId: orderData.paymentId,
    });

    await order.save();

    // Generate PDF in memory
    const pdfBuffer = await generateInvoiceBuffer(orderData);

    // Respond immediately with the PDF
    res.json({
      success: true,
      orderId: orderData.orderId,
      pdfBase64: pdfBuffer.toString("base64"),
      message: "Order created successfully. Confirmation email is being sent.",
    });

    // Send email in the background (after response is already sent)
    sendOrderConfirmationEmail({
      to: orderData.customer.email,
      customerName: orderData.customer.name,
      orderId: orderData.orderId,
      orderDate: orderData.createdAt || new Date().toISOString(),
      paymentMethod: orderData.paymentMethod || "Razorpay (Online)",
      status: orderData.status || "Confirmed",
      total: orderData.total,
      items: orderData.items.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
      })),
      shippingAddress: {
        name: orderData.customer.name,
        address: `${orderData.address.house}, ${orderData.address.street}`,
        city: orderData.address.city,
        state: orderData.address.state,
        pincode: orderData.address.pin,
        phone: orderData.customer.phone,
      },
      pdfBuffer,
    })
      .then(() => {
        console.log(`✅ Email sent to ${orderData.customer.email} for order ${orderData.orderId}`);
      })
      .catch((err) => {
        console.error(`❌ Email failed for ${orderData.orderId}:`, err.message);
      });
  } catch (error) {
    console.error("Order creation error:", error);
    return res.status(500).json({ message: error.message || "Failed to create order." });
  }
};
