const crypto = require("node:crypto");
const Razorpay = require("razorpay");

function getRazorpayInstance() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new Error("RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be set in .env");
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

/**
 * POST /api/payment/create-order
 * Creates a Razorpay order and returns the order id + key id to the frontend.
 *
 * Body: { amount: number (in INR), currency?: string, receipt?: string }
 */
exports.createOrder = async (req, res) => {
  try {
    const amountINR = Number(req.body?.amount);
    if (!amountINR || amountINR <= 0) {
      return res.status(400).json({ message: "Invalid amount. Must be a positive number in INR." });
    }

    const currency = String(req.body?.currency || "INR").toUpperCase();
    const receipt = String(req.body?.receipt || `rcpt_${Date.now()}`).slice(0, 40);

    const razorpay = getRazorpayInstance();

    const order = await razorpay.orders.create({
      amount: Math.round(amountINR * 100), // Razorpay expects paise
      currency,
      receipt,
    });

    return res.json({
      orderId: order.id,          // e.g. "order_xyz123"
      amount: order.amount,       // in paise
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("Razorpay create order error:", error);
    return res.status(500).json({ message: error.message || "Could not create payment order." });
  }
};

/**
 * POST /api/payment/verify
 * Verifies the Razorpay payment signature after the user completes payment.
 *
 * Body: {
 *   razorpay_order_id: string,
 *   razorpay_payment_id: string,
 *   razorpay_signature: string,
 * }
 */
exports.verifyPayment = (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: "Missing payment verification fields." });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return res.status(500).json({ message: "RAZORPAY_KEY_SECRET is not configured." });
    }

    // Razorpay signature = HMAC-SHA256(order_id + "|" + payment_id, key_secret)
    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Payment signature verification failed. Payment is not authentic." });
    }

    return res.json({
      verified: true,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
    });
  } catch (error) {
    console.error("Razorpay verify payment error:", error);
    return res.status(500).json({ message: error.message || "Payment verification failed." });
  }
};
