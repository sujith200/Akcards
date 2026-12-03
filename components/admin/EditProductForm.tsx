"use client";

import { FormEvent, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type Category = {
  id: number;
  name: string;
};

type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  category_id: number | null;
  image_url: string | null;
  featured: boolean;
};

type Props = {
  productId: number;
  onUpdated: () => void;
  onCancel: () => void;
};

export default function EditProductForm({
  productId,
  onUpdated,
  onCancel,
}: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [product, setProduct] = useState<Product | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [featured, setFeatured] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadData() {
      const [{ data: productData, error: productError }, { data: categoryData, error: categoryError }] =
        await Promise.all([
          supabase
            .from("products")
            .select(
              "id, name, description, price, category_id, image_url, featured"
            )
            .eq("id", productId)
            .single(),

          supabase
            .from("categories")
            .select("id, name")
            .order("name"),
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

      setProduct(productData);
      setCategories(categoryData ?? []);

      setName(productData.name);
      setDescription(productData.description ?? "");
      setPrice(String(productData.price));
      setCategoryId(
        productData.category_id
          ? String(productData.category_id)
          : ""
      );
      setFeatured(productData.featured);

      setLoading(false);
    }

    loadData();
  }, [productId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");
    setSaving(true);

    let imageUrl = product?.image_url ?? null;

    if (imageFile) {
      if (!imageFile.type.startsWith("image/")) {
        setError("Please select an image file.");
        setSaving(false);
        return;
      }

      if (imageFile.size > 10 * 1024 * 1024) {
        setError("Image must be smaller than 10 MB.");
        setSaving(false);
        return;
      }

      const extension =
        imageFile.name.split(".").pop() || "jpg";

      const fileName = `${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(fileName, imageFile);

      if (uploadError) {
        setError(uploadError.message);
        setSaving(false);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from("product-images")
        .getPublicUrl(fileName);

      imageUrl = publicUrlData.publicUrl;
    }

        const { error: updateError } = await supabase
    .from("products")
    .update({
        name: name.trim(),
        description: description.trim() || null,
        price: Number(price),
        category_id: Number(categoryId),
        image_url: imageUrl,
        featured,
    })
    .eq("id", productId);

    if (updateError) {
    console.error("PRODUCT UPDATE ERROR:", updateError);
    setError(updateError.message);
    setSaving(false);
    return;
    }

    setSuccess("Product updated successfully.");

    
    setImageFile(null);

    onUpdated();

    setSaving(false);
  }

  if (loading) {
    return <p>Loading product...</p>;
  }

  if (error && !product) {
    return <p>{error}</p>;
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Edit Product</h2>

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

      <input
        type="number"
        step="0.01"
        placeholder="Price"
        value={price}
        onChange={(event) => setPrice(event.target.value)}
        required
      />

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
          onChange={(event) =>
            setFeatured(event.target.checked)
          }
        />
        Featured on homepage
      </label>

      {product?.image_url && (
        <img
          src={product.image_url}
          alt={product.name}
          style={{
            width: "150px",
            height: "150px",
            objectFit: "cover",
            display: "block",
            marginBottom: "10px",
          }}
        />
      )}

      <input
        type="file"
        accept="image/*"
        onChange={(event) => {
          setImageFile(
            event.target.files?.[0] ?? null
          );
        }}
      />

      {imageFile && (
        <p>New image: {imageFile.name}</p>
      )}

      {error && <p>{error}</p>}
      {success && <p>{success}</p>}

      <button type="submit" disabled={saving}>
        {saving ? "Saving..." : "Save Changes"}
      </button>

      <button type="button" onClick={onCancel}>
        Cancel
      </button>
    </form>
  );
}