"use client";

import { FormEvent, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type Category = {
  id: number;
  name: string;
};

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function AddProductForm() {
  const [categories, setCategories] = useState<Category[]>([]);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [pricingType, setPricingType] = useState<"fixed" | "customized">("fixed");
  const [priceRange, setPriceRange] = useState("");
  const [price, setPrize] = useState("");
  const [customPrices, setCustomPrices] = useState([
  { qty: 100, price: "" },
  { qty: 200, price: "" },
  { qty: 300, price: "" },
  { qty: 400, price: "" },
  { qty: 500, price: "" },
  { qty: 750, price: "" },
  { qty: 1000, price: "" },
]);
  const [categoryId, setCategoryId] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [featured, setFeatured] = useState(false);

  useEffect(() => {
    async function loadCategories() {
      const { data, error } = await supabase
        .from("categories")
        .select("id, name")
        .order("name");

      if (error) {
        setError(error.message);
        return;
      }

      setCategories(data ?? []);
    }

    loadCategories();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!imageFile) {
      setError("Please select a product image.");
      return;
    }

    if (!imageFile.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }

    if (imageFile.size > 10 * 1024 * 1024) {
      setError("Image must be smaller than 10 MB.");
      return;
    }

    const slug = createSlug(name);
    setSaving(true);

    // Create a unique filename
    const extension = imageFile.name.split(".").pop() || "jpg";
    const fileName = `${crypto.randomUUID()}.${extension}`;

    // Upload image to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(fileName, imageFile);

    if (uploadError) {
      setError(uploadError.message);
      setSaving(false);
      return;
    }

    // Get public image URL
    const { data: publicUrlData } = supabase.storage
      .from("product-images")
      .getPublicUrl(fileName);

    const imageUrl = publicUrlData.publicUrl;

    // Save product
    const { error: productError } = await supabase
      .from("products")
      .insert({
      name,
      slug,
      description: description || null,
      price: Number(price),
      pricing_type: pricingType,
      custom_prices:
        pricingType === "customized"
          ? customPrices.map((item) => ({
              qty: item.qty,
              price: Number(item.price),
            }))
          : null,
      image_url: imageUrl,
      category_id: Number(categoryId),
      featured,
    });

      

    if (productError) {
      // Remove uploaded image if product creation failed
      await supabase.storage
        .from("product-images")
        .remove([fileName]);

      setError(productError.message);
      setSaving(false);
      return;
    }

    setName("");
    setDescription("");
    setPrize("");
    setCategoryId("");
    setImageFile(null);
    setFeatured(false);
    setPricingType("fixed");

    setCustomPrices([
      { qty: 100, price: "" },
      { qty: 200, price: "" },
      { qty: 300, price: "" },
      { qty: 400, price: "" },
      { qty: 500, price: "" },
      { qty: 750, price: "" },
      { qty: 1000, price: "" },
    ]);
    setSuccess("Product added successfully.");

    const fileInput = document.getElementById(
      "product-image"
    ) as HTMLInputElement | null;

    if (fileInput) {
      fileInput.value = "";
    }

    window.dispatchEvent(new Event("product-added"));

    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Add Product</h2>

      <input
        type="text"
        placeholder="Product name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        required
      />


      <textarea
        placeholder="Description"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />
      <select
        value={pricingType}
        onChange={(event) =>
          setPricingType(event.target.value as "fixed" | "customized")
        }
      >
        <option value="fixed">Fixed price</option>
        <option value="customized">Customized</option>
      </select>
      {pricingType === "fixed" && (
      <input
        type="number"
        step="0.01"
        placeholder="Price per card"
        value={price}
        onChange={(event) => setPrize(event.target.value)}
        required
      />
    )}

{pricingType === "customized" && (
  <div>
    <h3>Custom Prices</h3>

    {customPrices.map((item, index) => (
      <div key={item.qty}>
        <label>
          {item.qty} cards:
          <input
            type="number"
            min="0"
            placeholder={`Price for ${item.qty} cards`}
            value={item.price}
            onChange={(event) => {
              const updated = [...customPrices];
              updated[index] = {
                ...updated[index],
                price: event.target.value,
              };
              setCustomPrices(updated);
            }}
          />
        </label>
      </div>
    ))}
  </div>
)}
      <select
        value={categoryId}
        onChange={(event) => setCategoryId(event.target.value)}
        required
      >
        <option value="">Select category</option>

        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>

      <label>
        <input
          type="checkbox"
          checked={featured}
          onChange={(event) => setFeatured(event.target.checked)}
        />
        Featured on homepage
      </label>

      <input
        id="product-image"
        type="file"
        accept="image/*"
        onChange={(event) => {
          setImageFile(event.target.files?.[0] ?? null);
        }}
        required
      />

      {imageFile && <p>Selected: {imageFile.name}</p>}

      {error && <p>{error}</p>}

      {success && <p>{success}</p>}

      <button type="submit" disabled={saving}>
        {saving ? "Uploading..." : "Add Product"}
      </button>
    </form>
  );
}