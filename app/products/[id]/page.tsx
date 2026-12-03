import { notFound } from "next/navigation";
import { ProductDetail } from "../../../components/products/ProductDetail";
import { supabase } from "../../../lib/supabase";
import type { Product } from "../../../data/products";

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

function convertProduct(product: DbProduct, index: number): Product {
  const price = Number(product.price);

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
    category: product.categories?.slug ?? "",
    categoryLabel: product.categories?.name ?? "Uncategorized",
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

    pricing_type: product.pricing_type,
    custom_prices: product.custom_prices,

    category_id: product.category_id,
  };
}

export default async function ProductPage({
  params,
}: {
  params: { id: string };
}) {
  const productId = Number(params.id);

  if (Number.isNaN(productId)) {
    notFound();
  }

  const { data, error } = await supabase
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
    .eq("id", productId)
    .single();

  if (error || !data) {
    notFound();
  }

  const product = convertProduct(
    data as unknown as DbProduct,
    0
  );

  const { data: relatedData } = await supabase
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
    .eq("category_id", product.category_id)
    .neq("id", product.id)
    .limit(4);

  const related = (relatedData ?? []).map(
    (item, index) =>
      convertProduct(
        item as unknown as DbProduct,
        index
      )
  );

  return (
    <ProductDetail
      product={product}
      related={related}
    />
  );
}