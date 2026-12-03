"use client";

import Link from "next/link";
import { formatINR, priceTiers, type Product } from "../../data/products";
import { useCart } from "../cart/CartProvider";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const tier = priceTiers.find((item) => item.id === product.tier);

  return (
    <div className="product-card">
      <Link href={`/products/${product.id}`}>
        <div
          className="thumb"
          style={{
          background: "transparent",
          color: product.style.fg,
          position: "relative",
          overflow: "hidden",
          padding: 0,
          }}
        >
          <span className="tier-tag">{tier?.label}</span>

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
                <div className="mono">{product.initials}</div>
                <div className="mono-sub">
                  {product.categoryLabel}
                </div>
              </div>
            </>
          )}
        </div>
      </Link>

      <div className="product-body">
        <span className="pcat">{product.categoryLabel}</span>

        <h3>
          <Link href={`/products/${product.id}`}>
            {product.name}
          </Link>
        </h3>

        <div className="price-row">
          <div className="price">
            {formatINR(product.price)} <small>/ card</small>
          </div>

          <button
            className="btn btn-outline btn-sm"
            onClick={() => addToCart(product.id, 100, product)}
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
}