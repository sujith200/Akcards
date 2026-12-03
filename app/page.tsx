"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { HeroCarousel } from "../components/hero/HeroCarousel";
import { ProductGrid } from "../components/products/ProductGrid";
import { type Product, type Category } from "../data/products";
import { supabase } from "../lib/supabase";

type DbProduct = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  image_url: string | null;
  category_id: number | null;
  featured: boolean;
  categories: {
    name: string;
    slug: string;
    icon: string;
  } | null;
};

function convertProduct(product: DbProduct, index: number): Product {
  const price = Number(product.price);

  const categoryLabel =
    product.categories?.name ?? "Uncategorized";

  const categorySlug =
    product.categories?.slug ?? "";

  const tier =
    price <= 5
      ? "t5"
      : price <= 10
      ? "t10"
      : price <= 15
      ? "t15"
      : "t25";

  return {
    id: product.id,
    name: product.name,
    category: categorySlug,
    categoryLabel,
    price,
    tier,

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

    image_url: product.image_url,
    featured: product.featured,
  };
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHomepageData() {
      const [
        { data: productData, error: productError },
        { data: categoryData, error: categoryError },
      ] = await Promise.all([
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
        console.error(productError);
        setLoading(false);
        return;
      }

      if (categoryError) {
        console.error(categoryError);
        setLoading(false);
        return;
      }

      const convertedProducts = (
        (productData ?? []) as unknown as DbProduct[]
      ).map(convertProduct);

      const convertedCategories: Category[] = (
        categoryData ?? []
      ).map((category) => ({
        id: category.slug,
        label: category.name,
        icon: category.icon,
      }));

      setProducts(convertedProducts);
      setCategories(convertedCategories);
      setLoading(false);
    }

    loadHomepageData();
  }, []);

  const featuredProducts = products.filter(
  (product) => product.featured).slice(0, 8);

  return (
    <>
      <HeroCarousel />

      <section className="intro-section">
        <div className="container">
          <span className="eyebrow">Custom Wedding Stationery</span>

          <h2>
            Invitations that open like <em>the first page</em> of your story.
          </h2>

          <p>
            From the first save-the-date to the last thank-you card — AK CARDS
            designs, personalises and prints every piece of your wedding
            stationery, boxed and delivered to your door.
          </p>

          <div className="intro-actions">
            <Link href="/products" className="btn btn-primary">
              Browse Collections
            </Link>

            <Link href="/about" className="btn btn-outline">
              How It Works
            </Link>
          </div>

          <div className="intro-stats">
            <div>
              <strong>4,200+</strong>
              <span>Weddings Printed</span>
            </div>

            <div>
              <strong>60+</strong>
              <span>Card Designs</span>
            </div>

            <div>
              <strong>7 Days</strong>
              <span>Avg. Turnaround</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section band-maroon collections-section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Our Collections</span>
              <h2>One studio, every piece of the story</h2>
            </div>

            <Link
              href="/products"
              className="btn btn-outline"
            >
              View All Collections
            </Link>
          </div>

          <div className="cat-grid">
            {categories.slice(0, 4).map((category) => (
              <Link
                key={category.id}
                className="cat-tile"
                href={`/products?category=${category.id}`}
              >
                <div className="ico">{category.icon}</div>

                <h3>{category.label}</h3>

                <span>
                  {
                    products.filter(
                      (product) =>
                        product.category === category.id
                    ).length
                  }{" "}
                  designs
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section band-blush">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Handpicked</span>

              <h2>Featured Designs</h2>

              <p>
                A few favourites from this season&apos;s collection —
                customise any of these with your names, date and venue.
              </p>
            </div>

            <Link
              href="/products"
              className="btn btn-outline"
            >
              See Full Catalog
            </Link>
          </div>

          {loading ? (
            <p>Loading featured designs...</p>
          ) : featuredProducts.length > 0 ? (
            <ProductGrid products={featuredProducts} />
          ) : (
            <p>No featured designs available yet.</p>
          )}
        </div>
      </section>

      <section className="section band-ivory">
        <div className="container">
          <div
            className="section-head"
            style={{
              display: "block",
              textAlign: "center",
            }}
          >
            <div className="divider-orn">❇</div>

            <span
              className="eyebrow"
              style={{ display: "block" }}
            >
              The Process
            </span>

            <h2>From blank card to boxed set</h2>
          </div>

          <div className="steps">
            {[
              [
                "One",
                "Choose & Customise",
                "Pick a design and quantity, then send us your names, date and wording.",
              ],
              [
                "Two",
                "Pay 50% Advance",
                "A small advance confirms your slot and starts the design proof.",
              ],
              [
                "Three",
                "Approve Your Proof",
                "We email a digital proof for your sign-off before anything is printed.",
              ],
              [
                "Four",
                "Print, Pay Balance & Ship",
                "Pay the balance, and your finished cards are boxed and shipped.",
              ],
            ].map(([number, title, text]) => (
              <div className="step" key={number}>
                <span className="n">{number}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section band-blush">
        <div className="container">
          <div
            className="section-head"
            style={{
              display: "block",
              textAlign: "center",
            }}
          >
            <span
              className="eyebrow"
              style={{ display: "block" }}
            >
              Kind Words
            </span>

            <h2>From Recent Weddings</h2>
          </div>

          <div className="testi-grid">
            {[
              [
                "“The foil work on our maroon invites looked better in person than the proof — every relative asked where we got them printed.”",
                "Aishwarya & Karthik",
              ],
              [
                "“Being able to pay half upfront and the rest after we saw the final design took all the risk out of ordering online.”",
                "Meenakshi R.",
              ],
              [
                "“Return gift tags matched our invitation set perfectly. Delivered two days early, well before the wedding.”",
                "Naveen & Divya",
              ],
            ].map(([quote, who]) => (
              <div className="testi" key={who}>
                <p>{quote}</p>
                <div className="who">{who}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section band-ivory">
        <div className="container">
          <div className="cta-band">
            <h2>Ready to design your invitation set?</h2>

            <p>
              Browse over 60 designs across every price band, or write to us
              for a fully bespoke card.
            </p>

            <Link
              href="/products"
              className="btn btn-gold"
            >
              Start Browsing
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}