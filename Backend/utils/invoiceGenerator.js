const PDFDocument = require("pdfkit");
const fs = require("node:fs");
const path = require("node:path");

/**
 * Generates an invoice PDF for an order
 * @param {Object} order - Order details
 * @param {string} outputPath - Where to save the PDF
 * @returns {Promise<string>} - Path to generated PDF
 */
function generateInvoicePDF(order, outputPath) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: "A4" });
      const writeStream = fs.createWriteStream(outputPath);

      doc.pipe(writeStream);

      // Header - Company Info
      doc
        .fontSize(24)
        .font("Helvetica-Bold")
        .text("GLOWNEST", 50, 50)
        .fontSize(10)
        .font("Helvetica")
        .text("Premium Skincare & Beauty", 50, 80)
        .text("Email: kumbhareharsh786@gmail.com", 50, 95)
        .text("Website: glownest.com", 50, 110);

      // Invoice Title
      doc
        .fontSize(20)
        .font("Helvetica-Bold")
        .text("INVOICE", 400, 50, { align: "right" });

      // Order Details Box
      doc
        .fontSize(10)
        .font("Helvetica")
        .text(`Order ID: ${order.orderId}`, 400, 80, { align: "right" })
        .text(`Date: ${new Date(order.createdAt).toLocaleDateString("en-IN")}`, 400, 95, { align: "right" })
        .text(`Payment: ${order.paymentMethod}`, 400, 110, { align: "right" });

      // Horizontal line
      doc
        .moveTo(50, 140)
        .lineTo(545, 140)
        .stroke();

      // Customer Details
      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .text("Bill To:", 50, 160);

      doc
        .fontSize(10)
        .font("Helvetica")
        .text(order.customer.name, 50, 180)
        .text(order.customer.email, 50, 195)
        .text(order.customer.phone, 50, 210);

      // Shipping Address
      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .text("Ship To:", 320, 160);

      doc
        .fontSize(10)
        .font("Helvetica")
        .text(order.address.house, 320, 180)
        .text(`${order.address.street}, ${order.address.city}`, 320, 195)
        .text(`${order.address.state} - ${order.address.pin}`, 320, 210);

      // Items Table Header
      const tableTop = 260;
      doc
        .fontSize(10)
        .font("Helvetica-Bold")
        .text("Item", 50, tableTop)
        .text("Qty", 320, tableTop, { width: 50, align: "center" })
        .text("Price", 390, tableTop, { width: 70, align: "right" })
        .text("Amount", 475, tableTop, { width: 70, align: "right" });

      // Table line
      doc
        .moveTo(50, tableTop + 15)
        .lineTo(545, tableTop + 15)
        .stroke();

      // Items
      let yPosition = tableTop + 25;
      doc.font("Helvetica");

      order.items.forEach((item) => {
        if (yPosition > 700) {
          doc.addPage();
          yPosition = 50;
        }

        doc
          .text(item.name, 50, yPosition, { width: 250 })
          .text(item.quantity.toString(), 320, yPosition, { width: 50, align: "center" })
          .text(`₹${item.price.toFixed(0)}`, 390, yPosition, { width: 70, align: "right" })
          .text(`₹${(item.price * item.quantity).toFixed(0)}`, 475, yPosition, { width: 70, align: "right" });

        yPosition += 25;
      });

      // Totals section
      yPosition += 20;
      doc
        .moveTo(320, yPosition)
        .lineTo(545, yPosition)
        .stroke();

      yPosition += 15;

      // Subtotal
      doc
        .fontSize(10)
        .text("Subtotal:", 390, yPosition, { width: 85, align: "left" })
        .text(`₹${order.subtotal.toFixed(0)}`, 475, yPosition, { width: 70, align: "right" });

      yPosition += 20;

      // Discount (if any)
      if (order.discount > 0) {
        doc
          .text("Discount:", 390, yPosition, { width: 85, align: "left" })
          .text(`-₹${order.discount.toFixed(0)}`, 475, yPosition, { width: 70, align: "right" });
        yPosition += 20;
      }

      // Shipping
      doc
        .text("Delivery:", 390, yPosition, { width: 85, align: "left" })
        .text(order.shipping > 0 ? `₹${order.shipping.toFixed(0)}` : "FREE", 475, yPosition, { width: 70, align: "right" });

      yPosition += 20;

      // Total line
      doc
        .moveTo(320, yPosition)
        .lineTo(545, yPosition)
        .stroke();

      yPosition += 15;

      // Total
      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .text("Total:", 390, yPosition, { width: 85, align: "left" })
        .text(`₹${order.total.toFixed(0)}`, 475, yPosition, { width: 70, align: "right" });

      // Footer
      doc
        .fontSize(8)
        .font("Helvetica")
        .text(
          "Thank you for shopping with GlowNest! For any queries, contact us at kumbhareharsh786@gmail.com",
          50,
          750,
          { align: "center", width: 495 }
        );

      doc.end();

      writeStream.on("finish", () => resolve(outputPath));
      writeStream.on("error", reject);
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = { generateInvoicePDF };
