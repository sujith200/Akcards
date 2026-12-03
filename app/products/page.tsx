"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { priceTiers, type Product, type Category } from "../../data/products";
import { ProductGrid } from "../../components/products/ProductGrid";
import { supabase } from "../../lib/supabase";

type DbProduct = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  image_url: string | null;
  category_id: number | null;
  featured: boolean;
    pricing_type: "fixed" | "customized";
  custom_prices: {
    qty: number;
    price: number;
  }[] | null;
  categories: {
    name: string;
    slug: string;
    icon: string;
  } | null;
};

function ProductsContent() {
  const params = useSearchParams();

  const [tier, setTier] = useState(() => params.get("tier") ?? "all");
  const [category, setCategory] = useState(
    () => params.get("category") ?? "all"
  );

  const [sort, setSort] = useState("featured");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError("");

      const [{ data: productData, error: productError }, { data: categoryData, error: categoryError }] =
        await Promise.all([
          supabase
            .from("products")
            .select(`
              id,
              name,
              slug,
              description,
              price,
              image_url,
              category_id,
              featured,
              pricing_type,
              custom_prices,
              categories (
                name,
                slug,
                icon
              )
            `)
            .order("id"),

          supabase
            .from("categories")
            .select("id, name, slug, icon")
            .order("id"),
        ]);

      if (productError) {
        setError(productError.message);
        setLoading(false);
        return;
      }

      if (categoryError) {
        setError(categoryError.message);
        setLoading(false);
        return;
      }

      const dbProducts = (productData ?? []) as unknown as DbProduct[];

      const convertedProducts: Product[] = dbProducts.map(
        (product, index) => {
          const price = Number(product.price);

          const tierInfo =
            priceTiers.find((item) => price <= item.max) ??
            priceTiers[priceTiers.length - 1];

          const categoryInfo = product.categories;

          return {
            id: product.id,
            name: product.name,
            image_url: product.image_url,
            pricing_type: product.pricing_type,
            custom_prices: product.custom_prices,
            category: categoryInfo?.slug ?? "",
            categoryLabel: categoryInfo?.name ?? "Uncategorized",
            price,
            tier: tierInfo.id,
            featured: product.featured,

            style: {
              bg:
                index % 3 === 0
                  ? "linear-gradient(150deg,#7A1F2B,#5C1620)"
                  : index % 3 === 1
                  ? "linear-gradient(150deg,#B8873A,#8C641F)"
                  : "linear-gradient(150deg,#1F4B3F,#123128)",
              fg: "#F4E7DA",
            },

            initials: product.name
              .split(" ")
              .map((word) => word[0])
              .slice(0, 2)
              .join(""),

            desc:
              product.description ??
              "A handcrafted wedding stationery design, fully customisable with your details.",

            minQty: 100,
            
          };
        }
      );

      const convertedCategories: Category[] = (categoryData ?? []).map(
        (category) => ({
          id: category.slug,
          label: category.name,
          icon: category.icon,
        })
      );

      setProducts(convertedProducts);
      setCategories(convertedCategories);
      setLoading(false);
    }

    loadData();
  }, []);

  const filtered = useMemo(() => {
    return products
      .filter(
        (product) =>
          (tier === "all" || product.tier === tier) &&
          (category === "all" || product.category === category)
      )
      .sort((a, b) =>
        sort === "low"
          ? a.price - b.price
          : sort === "high"
          ? b.price - a.price
          : sort === "name"
          ? a.name.localeCompare(b.name)
          : 0
      );
  }, [products, tier, category, sort]);

  if (loading) {
    return (
      <section className="section-tight band-ivory">
        <div className="container">
          <p>Loading collections...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="section-tight band-ivory">
        <div className="container">
          <p>Error loading collections: {error}</p>
        </div>
      </section>
    );
  }

  return (
    <>
      <div className="page-head">
        <div className="container">
          <span className="crumb">
            <Link href="/">Home</Link> / Collections
          </span>

          <h1 style={{ marginTop: 10 }}>All Collections</h1>

          <p style={{ maxWidth: 520, margin: "0 auto" }}>
            Filter by price band or occasion to find the right card, then
            customise it with your details before we print.
          </p>
        </div>
      </div>

      <section className="section-tight band-ivory">
        <div className="container">

          <div style={{ marginBottom: 20 }}>
            <span className="eyebrow">Price Band</span>

            <div className="filters">
              {[{ id: "all", label: "All Prices" }, ...priceTiers].map(
                (item) => (
                  <button
                    key={item.id}
                    className={`chip${
                      tier === item.id ? " active" : ""
                    }`}
                    onClick={() => setTier(item.id)}
                  >
                    {item.label}
                  </button>
                )
              )}
            </div>
          </div>

          <div>
            <span className="eyebrow">Occasion</span>

            <div className="filters">
              {[
                { id: "all", label: "All Categories" },
                ...categories,
              ].map((item) => (
                <button
                  key={item.id}
                  className={`chip${
                    category === item.id ? " active" : ""
                  }`}
                  onClick={() => setCategory(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="toolbar" style={{ marginTop: 30 }}>
            <span
              style={{
                fontSize: ".85rem",
                color: "var(--ink-soft)",
              }}
            >
              {filtered.length} design
              {filtered.length === 1 ? "" : "s"}
            </span>

            <div className="sort">
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              >
                <option value="featured">Sort: Featured</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
                <option value="name">Name: A–Z</option>
              </select>
            </div>
          </div>

          {filtered.length ? (
            <ProductGrid products={filtered} />
          ) : (
            <div className="empty-state">
              <div className="ico">🔍</div>
              <p>
                No designs in this range yet. Try another category or price
                band.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <section className="section-tight band-ivory">
          <div className="container" />
        </section>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}