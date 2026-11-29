const PDFDocument = require("pdfkit");

/**
 * Generates an invoice PDF in memory and returns it as a Buffer
 * @param {Object} order - Order details
 * @returns {Promise<Buffer>} - PDF buffer
 */
function generateInvoiceBuffer(order) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: "A4" });
      const chunks = [];

      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      // ── Header ──
      doc
        .fontSize(26)
        .font("Helvetica-Bold")
        .fillColor("#254C3A")
        .text("GLOWNEST", 50, 50);

      doc
        .fontSize(10)
        .font("Helvetica")
        .fillColor("#666666")
        .text("Premium Skincare & Beauty", 50, 82)
        .text("kumbhareharsh786@gmail.com", 50, 96);

      // Invoice label (top right)
      doc
        .fontSize(22)
        .font("Helvetica-Bold")
        .fillColor("#254C3A")
        .text("INVOICE", 400, 50, { align: "right" });

      doc
        .fontSize(10)
        .font("Helvetica")
        .fillColor("#333333")
        .text(`Order ID: ${order.orderId}`, 400, 82, { align: "right" })
        .text(`Date: ${new Date(order.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`, 400, 96, { align: "right" })
        .text(`Payment: ${order.paymentMethod}`, 400, 110, { align: "right" });

      // Divider
      doc
        .moveTo(50, 130)
        .lineTo(545, 130)
        .strokeColor("#254C3A")
        .lineWidth(1.5)
        .stroke();

      // ── Bill To / Ship To ──
      doc
        .fontSize(11)
        .font("Helvetica-Bold")
        .fillColor("#254C3A")
        .text("BILL TO", 50, 150)
        .text("SHIP TO", 320, 150);

      doc
        .fontSize(10)
        .font("Helvetica")
        .fillColor("#333333")
        .text(order.customer.name, 50, 168)
        .text(order.customer.email, 50, 182)
        .text(order.customer.phone, 50, 196)
        .text(`${order.address.house}, ${order.address.street}`, 320, 168)
        .text(`${order.address.city}, ${order.address.state}`, 320, 182)
        .text(`PIN: ${order.address.pin}`, 320, 196);

      // ── Items Table ──
      const tableTop = 240;

      // Table header background
      doc
        .rect(50, tableTop, 495, 22)
        .fillColor("#254C3A")
        .fill();

      doc
        .fontSize(10)
        .font("Helvetica-Bold")
        .fillColor("#FFFFFF")
        .text("ITEM", 60, tableTop + 6)
        .text("QTY", 350, tableTop + 6, { width: 50, align: "center" })
        .text("PRICE", 410, tableTop + 6, { width: 60, align: "right" })
        .text("TOTAL", 480, tableTop + 6, { width: 60, align: "right" });

      // Table rows
      let y = tableTop + 30;
      doc.font("Helvetica").fillColor("#333333").fontSize(10);

      order.items.forEach((item, i) => {
        // Alternate row shading
        if (i % 2 === 0) {
          doc.rect(50, y - 4, 495, 22).fillColor("#F7F7F5").fill();
        }

        doc
          .fillColor("#333333")
          .text(item.name, 60, y, { width: 280 })
          .text(String(item.quantity), 350, y, { width: 50, align: "center" })
          .text(`\u20B9${item.price.toFixed(0)}`, 410, y, { width: 60, align: "right" })
          .text(`\u20B9${(item.price * item.quantity).toFixed(0)}`, 480, y, { width: 60, align: "right" });

        y += 25;
      });

      // ── Totals ──
      y += 10;
      doc
        .moveTo(320, y)
        .lineTo(545, y)
        .strokeColor("#CCCCCC")
        .lineWidth(1)
        .stroke();

      y += 12;

      function totalRow(label, value, bold = false, color = "#333333") {
        doc
          .fontSize(10)
          .font(bold ? "Helvetica-Bold" : "Helvetica")
          .fillColor(color)
          .text(label, 380, y, { width: 100, align: "left" })
          .text(value, 480, y, { width: 60, align: "right" });
        y += 20;
      }

      totalRow("Subtotal:", `\u20B9${order.subtotal.toFixed(0)}`);

      if (order.discount > 0) {
        totalRow("Discount:", `-\u20B9${order.discount.toFixed(0)}`, false, "#254C3A");
      }

      totalRow("Delivery:", order.shipping > 0 ? `\u20B9${order.shipping.toFixed(0)}` : "FREE");

      doc
        .moveTo(320, y)
        .lineTo(545, y)
        .strokeColor("#254C3A")
        .lineWidth(1.5)
        .stroke();

      y += 10;
      totalRow("TOTAL:", `\u20B9${order.total.toFixed(0)}`, true, "#254C3A");

      // ── Footer ──
      doc
        .fontSize(9)
        .font("Helvetica")
        .fillColor("#999999")
        .text(
          "Thank you for shopping with GlowNest! For queries: kumbhareharsh786@gmail.com",
          50,
          760,
          { align: "center", width: 495 }
        );

      doc
        .moveTo(50, 752)
        .lineTo(545, 752)
        .strokeColor("#CCCCCC")
        .lineWidth(1)
        .stroke();

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = { generateInvoiceBuffer };
