"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { formatINR } from "../../data/products";
import { useCart } from "../../components/cart/CartProvider";

type RazorpayOrder = { id: string; amount: number; currency: string; keyId: string };
type RazorpayVerificationResponse = { verified: boolean };
type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; email: string; contact: string };
  handler: (response: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => Promise<void>;
  modal: { ondismiss: () => void };
};

interface RazorpayInstance { open: () => void }
interface RazorpayConstructor { new (options: RazorpayOptions): RazorpayInstance }
declare global { interface Window { Razorpay?: RazorpayConstructor } }

let razorpayScript: Promise<void> | null = null;
const loadRazorpay = () => {
  if (window.Razorpay) return Promise.resolve();
  if (razorpayScript) return razorpayScript;
  razorpayScript = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => window.Razorpay ? resolve() : reject(new Error("Razorpay Checkout could not be loaded."));
    script.onerror = () => reject(new Error("Unable to load Razorpay Checkout."));
    document.body.appendChild(script);
  });
  return razorpayScript;
};

export default function CheckoutPage() {
  const { lines, subtotal, ready, clearCart } = useCart();
  const [payMode, setPayMode] = useState<"split" | "full">("split");
  const [confirmation, setConfirmation] = useState<{ name: string; email: string; id: string } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const advance = Math.round(subtotal / 2 * 100) / 100;
  const balance = subtotal - advance;
  const dueNow = payMode === "split" ? advance : subtotal;
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (processing) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get("fullname") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();
    if (!name || !email || !phone) { window.alert("Please fill in your name, email and phone number."); return; }
    setProcessing(true); setPaymentError("");
    try {
      const response = await fetch("/api/razorpay/create-order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ amount: dueNow, receipt: `ak-cards-${Date.now()}-${Math.random().toString(36).slice(2, 8)}` }) });
      if (!response.ok) throw new Error("Unable to create the payment order.");
      const order = await response.json() as RazorpayOrder;
      if (!order.id || !order.keyId || !order.amount || !order.currency) throw new Error("The payment order response was invalid.");
      await loadRazorpay();
      if (!window.Razorpay) throw new Error("Razorpay Checkout is unavailable.");
      new window.Razorpay({
        key: order.keyId, amount: order.amount, currency: order.currency, name: "AK Cards",
        description: payMode === "split" ? "50% advance payment" : "Full payment",
        order_id: order.id, prefill: { name, email, contact: phone },
        handler: async ({ razorpay_payment_id, razorpay_order_id, razorpay_signature }) => {
          try {
            const verificationResponse = await fetch("/api/razorpay/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ razorpay_payment_id, razorpay_order_id, razorpay_signature })
            });
            if (!verificationResponse.ok) throw new Error("Payment verification failed. Please contact support before trying again.");
            const verification = await verificationResponse.json() as RazorpayVerificationResponse;
            if (verification.verified !== true) throw new Error("Payment could not be verified. Your cart is still intact.");
            setConfirmation({ name, email, id: `AK CARDS-${Date.now().toString().slice(-8)}` });
            clearCart();
            setProcessing(false);
          } catch (error) {
            setPaymentError(error instanceof Error ? error.message : "Payment verification failed. Your cart is still intact.");
            setProcessing(false);
          }
        },
        modal: { ondismiss: () => { setPaymentError("Payment was cancelled. Your cart is still intact."); setProcessing(false); } }
      }).open();
    } catch (error) { setPaymentError(error instanceof Error ? error.message : "Payment could not be started. Please try again."); setProcessing(false); }
  };
  return <><div className="page-head"><div className="container"><span className="crumb"><Link href="/">Home</Link> / <Link href="/cart">Cart</Link> / Checkout</span><h1 style={{ marginTop: 10 }}>Checkout</h1></div></div><section className="section-tight band-ivory"><div className="container">{paymentError && <p role="alert" style={{ color: "#a33", textAlign: "center" }}>{paymentError}</p>}{confirmation ? <div className="order-conf"><div className="ico">✓</div><h2>Order Placed — {confirmation.id}</h2><p style={{ maxWidth: 480, margin: "0 auto 8px" }}>Thank you, {confirmation.name}. We&apos;ve reserved your order and a confirmation with your billing invoice is on its way to <strong>{confirmation.email}</strong>.</p>{payMode === "split" ? <p style={{ maxWidth: 480, margin: "0 auto 24px" }}>You&apos;ve paid the {formatINR(advance)} advance to begin customisation. Once your design proof is approved, we&apos;ll email a secure link to pay the remaining {formatINR(balance)} before final printing and dispatch.</p> : <p style={{ maxWidth: 480, margin: "0 auto 24px" }}>You&apos;ve paid the full amount of {formatINR(subtotal)}. We&apos;ll begin customisation and share a design proof shortly.</p>}<Link href="/" className="btn btn-primary">Back to Home</Link></div> : ready && !lines.length ? <div className="empty-state"><div className="ico">✉</div><h3>Your cart is empty</h3><p>Add a design to your cart before checking out.</p><Link href="/products" className="btn btn-primary">Browse Designs</Link></div> : <div className="checkout-grid"><div className="form-card"><h3>Billing &amp; Delivery Details</h3><form onSubmit={submit}><div className="field-row"><div className="field"><label>Full Name</label><input name="fullname" type="text" required /></div><div className="field"><label>Phone Number</label><input name="phone" type="tel" required /></div></div><div className="field"><label>Email (invoice sent here)</label><input name="email" type="email" required /></div><div className="field"><label>Delivery Address</label><textarea name="address" rows={3} required /></div><div className="field-row"><div className="field"><label>Wedding / Event Date</label><input name="eventdate" type="date" /></div><div className="field"><label>Names on Card</label><input name="names" type="text" placeholder="e.g. Aishwarya & Karthik" /></div></div><div className="split-plan"><h4>Choose Your Payment Plan</h4><div className="pay-options"><button type="button" className={`pay-opt${payMode === "split" ? " active" : ""}`} onClick={() => setPayMode("split")}><strong style={{ display: "block", marginBottom: 4 }}>Split Payment</strong>50% now, balance after proof approval</button><button type="button" className={`pay-opt${payMode === "full" ? " active" : ""}`} onClick={() => setPayMode("full")}><strong style={{ display: "block", marginBottom: 4 }}>Pay in Full</strong>100% now, nothing due later</button></div><div className="split-step"><div className="dot">1</div><div><strong>Advance — due now</strong><span>Confirms your order and starts your design proof.</span></div></div><div className="split-step"><div className="dot">2</div><div><strong>Balance — after customisation</strong><span>Invoiced to your email once you approve the final proof, payable before printing.</span></div></div></div><button type="submit" disabled={processing} className="btn btn-primary btn-block">{processing ? "Opening secure payment…" : <>Pay {formatINR(dueNow)} &amp; Place Order</>}</button><p style={{ fontSize: ".74rem", textAlign: "center", marginTop: 12 }}>Payments are processed securely. A billing invoice is emailed for every payment.</p></form></div><div className="summary-box"><h3>Order Summary</h3>{lines.map((line) => <div className="summary-row" key={line.product.id}><span>{line.product.name} × {line.qty}</span><span>{formatINR(line.lineTotal)}</span></div>)}<div className="summary-row"><span>Subtotal</span><span>{formatINR(subtotal)}</span></div><div className="summary-row total"><span>Payable Now</span><span>{formatINR(dueNow)}</span></div>{payMode === "split" && <div className="summary-row" style={{ color: "var(--ink-soft)" }}><span>Balance after proof approval</span><span>{formatINR(balance)}</span></div>}</div></div>}</div></section></>;
}
