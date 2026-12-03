export interface CardStyle { bg: string; fg: string }

export interface Category {
  id: string;
  label: string;
  icon: string;
}

export interface PriceTier {
  id: string;
  label: string;
  max: number;
}

export interface Product {
  id: number;
  name: string;
  category: string;
  categoryLabel: string;
  price: number;
  tier: string;
  style: CardStyle;
  initials: string;
  desc: string;
  minQty: number;
  image_url: string | null;
  featured: boolean;
  category_id?: number | null;

  pricing_type?: "fixed" | "customized";
  custom_prices?: {
  qty: number;
  price: number;
}[] | null;
}

const cardStyles: CardStyle[] = [
  { bg: "linear-gradient(150deg,#7A1F2B,#5C1620)", fg: "#F4E7DA" },
  { bg: "linear-gradient(150deg,#B8873A,#8C641F)", fg: "#2A1207" },
  { bg: "linear-gradient(150deg,#1F4B3F,#123128)", fg: "#F4E7DA" },
  { bg: "linear-gradient(150deg,#FBF6EC,#F0E2CC)", fg: "#7A1F2B" },
  { bg: "linear-gradient(150deg,#2A1E18,#1A120D)", fg: "#D9B876" },
  { bg: "linear-gradient(150deg,#D9B876,#B8873A)", fg: "#2A1207" },
];

export const categories: Category[] = [
  { id: "wedding-invites", label: "Invitations", icon: "❇" },
  { id: "save-the-date", label: "Custom Invitations", icon: "📆" },
  { id: "reception", label: "Reception Cards", icon: "🎉" },
  { id: "return-gifts", label: "Bill Books", icon: "🎁" },
  { id: "thank-you", label: "Thank You Cards", icon: "💚" },
  { id: "envelopes", label: "Envelopes & Boxes", icon: "📫" },
];

export const priceTiers: PriceTier[] = [
  { id: "t5", label: "Under ₹5", max: 5 },
  { id: "t10", label: "Under ₹10", max: 10 },
  { id: "t15", label: "Under ₹15", max: 15 },
  { id: "t25", label: "Under ₹25", max: 25 },
];

const names = [
  "Kumkum Bloom", "Royal Peacock", "Ivory Lotus", "Emerald Vows", "Gilded Mango Leaf", "Maroon Kalash", "Antique Paisley", "Sacred Thread", "Golden Swastik", "Blush Marigold", "Temple Bell", "Saffron Knot", "Vintage Foil", "Classic Monogram", "Silk Route", "Copper Peacock", "Rosewood Grace", "Mysore Silk", "Banyan Leaf", "Crimson Mandala", "Amber Jasmine", "Pearl Kalash", "Heritage Gold", "Coral Blossom",
];

function tierFor(price: number): PriceTier {
  return priceTiers.find((tier) => price <= tier.max) ?? priceTiers[priceTiers.length - 1];
}

export const products: Product[] = names.map((name, index) => {
  const category = categories[index % categories.length];
  const price = [3.5, 4.5, 7, 9, 12, 14, 18, 24][index % 8];
  return {
    id: index + 1,
    name,
    category: category.id,
    categoryLabel: category.label,
    price,
    tier: tierFor(price).id,
    style: cardStyles[index % cardStyles.length],
    initials: name.split(" ").map((word) => word[0]).slice(0, 2).join(""),
    desc: `A handcrafted "${name}" design from our ${category.label.toLowerCase()} collection. Premium cardstock, foil-ready artwork, fully customisable with your names, date and venue before printing.`,
    minQty: 100,
    image_url: null,
    featured: false,
  };
});

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", { minimumFractionDigits: amount % 1 ? 2 : 0 })}`;
}
