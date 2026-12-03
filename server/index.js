/**
 * AK CARDS   — backend starter
 * Handles: creating Razorpay orders (advance / balance), verifying payment
 * signatures, and emailing invoices to the customer.
 *
 * This is a minimal, single-file starting point — split into routes/
 * controllers/models as the project grows, and add a real database
 * (Postgres via Supabase/Neon is recommended) instead of the in-memory
 * `orders` object below.
 */

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
const Razorpay = require("razorpay");
const nodemailer = require("nodemailer");

const app = express();
app.use(cors());
app.use(express.json());

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

// TEMPORARY in-memory store — replace with a real database table.
const orders = {};

/**
 * POST /api/orders
 * body: { customer: {name,email,phone,address}, lines: [{name,qty,price}], payMode: "split"|"full" }
 * Creates a local order record + a Razorpay order for the amount due now.
 */
app.post("/api/orders", async (req, res) => {
  try {
    const { customer, lines, payMode } = req.body;
    const subtotal = lines.reduce((s, l) => s + l.qty * l.price, 0);
    const advance = Math.round((subtotal / 2) * 100) / 100;
    const balance = subtotal - advance;
    const dueNow = payMode === "split" ? advance : subtotal;

    const orderId = "AK CARDS -" + Date.now();
    const rpOrder = await razorpay.orders.create({
      amount: Math.round(dueNow * 100), // paise
      currency: "INR",
      receipt: orderId,
      notes: { stage: payMode === "split" ? "advance" : "full" },
    });

    orders[orderId] = {
      orderId, customer, lines, subtotal, advance, balance, payMode,
      status: "awaiting_advance_payment",
      razorpayAdvanceOrderId: rpOrder.id,
    };

    res.json({ orderId, razorpayOrderId: rpOrder.id, amount: rpOrder.amount, key: process.env.RAZORPAY_KEY_ID });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not create order" });
  }
});

/**
 * POST /api/orders/:orderId/verify
 * body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
 * Verifies the Razorpay signature, marks the order paid, and emails an invoice.
 */
app.post("/api/orders/:orderId/verify", async (req, res) => {
  const order = orders[req.params.orderId];
  if (!order) return res.status(404).json({ error: "Order not found" });

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (expected !== razorpay_signature) {
    return res.status(400).json({ error: "Invalid payment signature" });
  }

  order.status = order.payMode === "split" ? "advance_paid_in_customisation" : "paid_in_full";
  await sendInvoiceEmail(order, order.payMode === "split" ? "advance" : "full");

  res.json({ ok: true, status: order.status });
});

/**
 * POST /api/orders/:orderId/request-balance
 * Call this once the design proof is approved, to email the customer a
 * balance-payment link (create a second Razorpay order the same way as above).
 */
app.post("/api/orders/:orderId/request-balance", async (req, res) => {
  const order = orders[req.params.orderId];
  if (!order) return res.status(404).json({ error: "Order not found" });

  const rpOrder = await razorpay.orders.create({
    amount: Math.round(order.balance * 100),
    currency: "INR",
    receipt: order.orderId + "-BAL",
    notes: { stage: "balance" },
  });
  order.razorpayBalanceOrderId = rpOrder.id;
  order.status = "awaiting_balance_payment";

  // In production, email a hosted checkout link (or a link to your site's
  // /pay-balance page) built around rpOrder.id rather than the raw id.
  await sendInvoiceEmail(order, "balance_request");

  res.json({ ok: true, razorpayOrderId: rpOrder.id });
});

async function sendInvoiceEmail(order, kind){
  const { customer, subtotal, advance, balance, orderId } = order;
  const subjectMap = {
    advance: `Order Confirmed — Advance Payment Received (${orderId})`,
    full: `Order Confirmed — Payment Received in Full (${orderId})`,
    balance_request: `Your Design Proof Is Ready — Balance Payment Due (${orderId})`,
  };
  const bodyMap = {
    advance: `We've received your advance payment of ₹${advance}. We'll begin customising your order and email a design proof shortly. Balance due later: ₹${balance}.`,
    full: `We've received your full payment of ₹${subtotal}. We'll begin customising your order and email a design proof shortly.`,
    balance_request: `Your design proof has been approved. Please pay the remaining balance of ₹${balance} to move to printing and dispatch.`,
  };

  await transporter.sendMail({
    from: `"AK CARDS  " <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
    to: customer.email,
    subject: subjectMap[kind],
    text: bodyMap[kind],
    // TODO: replace with a proper HTML invoice template (attach a PDF via
    // a library like pdfkit if you want a downloadable invoice, too).
  });
}

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`AK CARDS   API running on port ${PORT}`));
