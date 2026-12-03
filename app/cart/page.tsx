"use client";

import Link from "next/link";
import { formatINR } from "../../data/products";
import { useCart } from "../../components/cart/CartProvider";

export default function CartPage() {
  const { lines, subtotal, removeFromCart, updateQty, ready } = useCart();
  return <><div className="page-head"><div className="container"><span className="crumb"><Link href="/">Home</Link> / Cart</span><h1 style={{ marginTop: 10 }}>Your Cart</h1></div></div>
<section className="section-tight band-ivory">
  <div className="container">
    {ready && !lines.length ? (
      <div className="empty-state">
        <div className="ico">✉</div>
        <h3>Your cart is empty</h3>
        <p>
          Explore our wedding invitation collections and add a design to get started.
        </p>
        <Link href="/products" className="btn btn-primary">
          Browse Designs
        </Link>
      </div>
    ) : (
      <div className="cart-grid">
        <div>
          {lines.map((line) => (
            <div className="cart-row" key={line.product.id}>
              <div
  className="cart-thumb"
  style={{
    background: line.product.style.bg,
    color: line.product.style.fg,
    overflow: "hidden",
    padding: 0,
  }}
>
  {line.product.image_url ? (
    <img
      src={line.product.image_url}
      alt={line.product.name}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        display: "block",
      }}
    />
  ) : (
    <span>{line.product.initials}</span>
  )}
</div>

              <div>
                <h4>
                  <Link href={`/products/${line.product.id}`}>
                    {line.product.name}
                  </Link>
                </h4>

                <span
                  style={{
                    fontSize: ".8rem",
                    color: "var(--ink-soft)",
                  }}
                >
                  {line.product.categoryLabel} ·{" "}
                  {formatINR(line.product.price)} / card
                </span>

                <div
  className="qty-box"
  style={{ marginTop: 8, width: "fit-content" }}
>
  <button
    onClick={() => updateQty(line.product.id, line.qty - 100)}
  >
    −
  </button>

  <span
    style={{
      minWidth: 60,
      textAlign: "center",
      display: "inline-block",
    }}
  >
    {line.qty}
  </span>

  <button
    onClick={() => updateQty(line.product.id, line.qty + 100)}
  >
    +
  </button>
</div>
                
              </div>

              <strong>{formatINR(line.lineTotal)}</strong>

              <button
                className="rm"
                onClick={() => removeFromCart(line.product.id)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        <div className="summary-box">
          <h3>Order Summary</h3>

          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatINR(subtotal)}</span>
          </div>

          <div className="summary-row">
            <span>Design &amp; Printing</span>
            <span>Included</span>
          </div>

          <div className="summary-row total">
            <span>Total</span>
            <span>{formatINR(subtotal)}</span>
          </div>

          <div className="split-note">
            <strong>Split Payment:</strong> Pay{" "}
            {formatINR(subtotal / 2)} (50%) now to confirm this order.
            The remaining {formatINR(subtotal / 2)} is billed to your
            email once your customised proof is approved.
          </div>

          <Link
            href="/checkout"
            className="btn btn-primary btn-block"
            style={{ marginTop: 18 }}
          >
            Proceed to Checkout
          </Link>
        </div>
      </div>
    )}
  </div>
</section>
</>;
}
