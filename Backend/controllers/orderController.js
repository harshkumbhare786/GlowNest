const mongoose = require("mongoose");
const { generateInvoiceBuffer } = require("../utils/invoiceGenerator");
const { sendOrderConfirmationEmail } = require("../utils/emailService");
const Order = require("../models/Order");
const Product = require("../models/Product");

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * GET /api/orders/my
 * Get all orders for the currently authenticated user (by userId or matching email)
 */
exports.getMyOrders = async (req, res) => {
  try {
    const emailPattern = req.user.email
      ? new RegExp(`^${escapeRegex(req.user.email)}$`, "i")
      : null;

    const query = emailPattern
      ? { $or: [{ userId: req.user._id }, { "customer.email": emailPattern }] }
      : { userId: req.user._id };

    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({
      success: true,
      orders: orders.map((order) => order.toClientJSON()),
    });
  } catch (error) {
    console.error("Get my orders error:", error);
    res.status(500).json({ message: "Failed to fetch orders", error: error.message });
  }
};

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

    const isSelf = req.user._id.toString() === userId;
    const emailPattern = isSelf && req.user.email
      ? new RegExp(`^${escapeRegex(req.user.email)}$`, "i")
      : null;

    const query = emailPattern
      ? { $or: [{ userId }, { "customer.email": emailPattern }] }
      : { userId };

    const orders = await Order.find(query)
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
 * GET /api/orders
 * Admin: get all orders across all customers
 */
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .sort({ createdAt: -1 })
      .limit(200);

    res.json({
      success: true,
      orders: orders.map((order) => order.toClientJSON()),
    });
  } catch (error) {
    console.error("Get all orders error:", error);
    res.status(500).json({ message: "Failed to fetch orders", error: error.message });
  }
};

/**
 * PATCH /api/orders/:orderId/status
 * Admin: update order fulfillment status
 */
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body || {};
    const allowedStatuses = ["Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid order status." });
    }

    const order = await Order.findOneAndUpdate(
      { orderId },
      { $set: { status } },
      { new: true },
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    res.json({
      success: true,
      order: order.toClientJSON(),
    });
  } catch (error) {
    console.error("Update order status error:", error);
    res.status(500).json({ message: "Failed to update order status", error: error.message });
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
    const orderData = req.body || {};

    if (!orderData.orderId || !orderData.customer || !Array.isArray(orderData.items) || orderData.items.length === 0) {
      return res.status(400).json({ message: "Missing required order fields." });
    }

    // Idempotent check if order already exists
    const existingOrder = await Order.findOne({ orderId: orderData.orderId });
    if (existingOrder) {
      return res.json({
        success: true,
        orderId: existingOrder.orderId,
        order: existingOrder.toClientJSON(),
        message: "Order already saved.",
      });
    }

    const normalizedCustomer = {
      name: String(orderData.customer.name || req.user.name || "").trim(),
      email: String(orderData.customer.email || req.user.email || "").trim().toLowerCase(),
      phone: String(orderData.customer.phone || req.user.phone || "").trim(),
    };

    const paymentMethod = orderData.paymentMethod === "Online payment"
      ? "Online payment"
      : "Cash on delivery";

    const status = orderData.status || (paymentMethod === "Online payment" ? "Confirmed" : "Pending");

    // Save order to database
    const order = new Order({
      orderId: orderData.orderId,
      userId: req.user._id, // From protect middleware
      customer: normalizedCustomer,
      address: orderData.address,
      items: orderData.items,
      subtotal: orderData.subtotal,
      discount: orderData.discount || 0,
      shipping: orderData.shipping || 0,
      total: orderData.total,
      status,
      paymentMethod,
      paymentId: orderData.paymentId,
    });

    await order.save();

    // Deduct ordered stock in MongoDB so all devices see updated inventory
    await Promise.all(
      order.items.map(async (item) => {
        if (!mongoose.isValidObjectId(item.productId)) return;
        const prod = await Product.findById(item.productId);
        if (prod) {
          prod.stock = Math.max(0, (prod.stock || 0) - item.quantity);
          await prod.save();
        }
      }),
    ).catch((err) => {
      console.error("⚠️ Stock deduction failed:", err.message);
    });

    // Generate PDF in memory (never fail order creation if PDF generation fails)
    let pdfBuffer = null;
    try {
      pdfBuffer = await generateInvoiceBuffer({
        ...orderData,
        customer: normalizedCustomer,
        paymentMethod,
        status,
      });
    } catch (pdfError) {
      console.error(`⚠️ PDF generation failed for ${orderData.orderId}:`, pdfError.message);
    }

    // Respond immediately with the saved order (and PDF if generated)
    res.json({
      success: true,
      orderId: order.orderId,
      order: order.toClientJSON(),
      ...(pdfBuffer ? { pdfBase64: pdfBuffer.toString("base64") } : {}),
      message: "Order created successfully.",
    });

    // Send email in the background (after response is already sent)
    if (pdfBuffer) {
      sendOrderConfirmationEmail({
        to: normalizedCustomer.email,
        customerName: normalizedCustomer.name,
        orderId: order.orderId,
        orderDate: order.createdAt.toISOString(),
        paymentMethod,
        status,
        total: order.total,
        items: order.items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price,
        })),
        shippingAddress: {
          name: normalizedCustomer.name,
          address: `${order.address.house}, ${order.address.street}`,
          city: order.address.city,
          state: order.address.state,
          pincode: order.address.pin,
          phone: normalizedCustomer.phone,
        },
        pdfBuffer,
      })
        .then(() => {
          console.log(`✅ Email sent to ${normalizedCustomer.email} for order ${order.orderId}`);
        })
        .catch((err) => {
          console.error(`❌ Email failed for ${order.orderId}:`, err.message);
        });
    }
  } catch (error) {
    console.error("Order creation error:", error);
    return res.status(500).json({ message: error.message || "Failed to create order." });
  }
};
