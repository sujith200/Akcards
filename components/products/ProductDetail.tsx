"use client";

import Link from "next/link";
import { useState } from "react";
import { formatINR, priceTiers, type Product } from "../../data/products";
import { useCart } from "../cart/CartProvider";
import { ProductGrid } from "./ProductGrid";

export function ProductDetail({ product, related }: { product: Product; related: Product[] }) {
  const [qty, setQty] = useState(product.minQty);
  const isCustomized = product.pricing_type === "customized";
  console.log("PRODUCT PRICING DEBUG:", {
  pricing_type: product.pricing_type,
  custom_prices: product.custom_prices,
});

const getCustomPrice = (quantity: number) => {
  if (!product.custom_prices?.length) return 0;

  const tier = product.custom_prices
    .slice()
    .sort((a, b) => a.qty - b.qty)
    .find((item) => quantity <= item.qty);

  return tier?.price ?? product.custom_prices[product.custom_prices.length - 1].price;
};

const currentPrice = isCustomized
  ? getCustomPrice(qty)
  : product.price;

const totalPrice = isCustomized
  ? currentPrice
  : product.price * qty;
  const [added, setAdded] = useState(false);
  const { addToCart } = useCart();
  const changeQty = (value: number) => {
  if (product.pricing_type === "customized" && product.custom_prices?.length) {
    const tiers = [...product.custom_prices].sort((a, b) => a.qty - b.qty);

    const currentIndex = tiers.findIndex((item) => item.qty === qty);

    if (value > qty) {
      // Go to next custom quantity
      const nextTier = tiers[currentIndex + 1];

      if (nextTier) {
        setQty(nextTier.qty);
      }

      return;
    }

    if (value < qty) {
      // Go to previous custom quantity
      const previousTier = tiers[currentIndex - 1];

      if (previousTier) {
        setQty(previousTier.qty);
      }

      return;
    }

    return;
  }

  setQty(Math.max(50, value));
};

  const add = () => {
    addToCart(product.id, qty || product.minQty, product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };
  return <><div className="page-head" style={{ padding: "26px 0" }}><div className="container"><span className="crumb"><Link href="/">Home</Link> / <Link href="/products">Collections</Link> / {product.name}</span></div></div><section className="section-tight band-ivory"><div className="container pd-grid">
 <div
  className="pd-visual"
  style={{
    background: "transparent",
    color: product.style.fg,
    padding: 0,
    overflow: "hidden",
  }}
>
  {product.image_url ? (
    <img
      src={product.image_url}
      alt={product.name}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        display: "block",
      }}
    />
  ) : (
    <>
      <div className="frame" />

      <div style={{ textAlign: "center" }}>
        <div className="mono" style={{ fontSize: "3.6rem" }}>
          {product.initials}
        </div>

        <div
          className="mono-sub"
          style={{
            letterSpacing: ".3em",
            fontSize: ".62rem",
            textTransform: "uppercase",
            marginTop: 12,
          }}
        >
          {product.categoryLabel}
        </div>
      </div>
    </>
  )}
</div><div className="pd-info"><span className="pcat">{product.categoryLabel}</span><h1 style={{ marginTop: ".2em" }}>{product.name}</h1>
<div className="pd-price">
  {isCustomized
    ? formatINR(currentPrice)
    : formatINR(product.price)}

  <small
    style={{
      fontSize: "1rem",
      color: "var(--ink-soft)",
      fontFamily: "'Jost',sans-serif",
    }}
  >
    {isCustomized
      ? ` total for ${qty} cards`
      : `/ card, min ${product.minQty} cards`}
  </small>
</div>
<p>{product.desc}</p><div className="qty-row"><div className="qty-box"><button type="button" onClick={() => changeQty(qty - 50)}>−</button><input type="number" step="50" min="50" value={qty} onChange={(event) => changeQty(Number(event.target.value))} /><button type="button" onClick={() => changeQty(qty + 50)}>+</button></div><span style={{ fontSize: ".85rem", color: "var(--ink-soft)" }}>cards &nbsp;•&nbsp;
   Total: <strong>{formatINR(totalPrice)}</strong>
   </span></div><button className="btn btn-primary btn-block" onClick={add}>{added ? "Added to Cart ✓" : "Add to Cart"}</button><div className="split-note"><strong>Split payment available:</strong> pay 50% now to start customisation and hold your slot — the balance is emailed as an invoice once you approve the design proof.</div><div className="pd-meta"><dl><dt>Price Band</dt><dd>{priceTiers.find((tier) => tier.id === product.tier)?.label}</dd><dt>Material</dt><dd>Premium matte / foil-ready cardstock</dd><dt>Customisation</dt><dd>Names, date, venue, wording &amp; colour tweaks</dd><dt>Turnaround</dt><dd>5–7 days after proof approval</dd></dl></div></div></div></section><section className="section band-blush"><div className="container"><div className="section-head"><div><span className="eyebrow">You May Also Like</span><h2>More from this collection</h2></div></div><ProductGrid products={related} /></div></section></>;
}
