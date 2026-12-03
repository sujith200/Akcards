"use client";
import EditProductForm from "./EditProductForm";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type Product = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  image_url: string | null;
  category_id: number | null;
  featured: boolean;
};

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingProductId, setEditingProductId] = useState<number | null>(null);

 async function handleDelete(product: Product) {
  const confirmed = window.confirm(
    `Delete "${product.name}"? This cannot be undone.`
  );

  if (!confirmed) {
    return;
  }

  setError("");

  // Delete product from database
  const { error: deleteError } = await supabase
    .from("products")
    .delete()
    .eq("id", product.id);

  if (deleteError) {
    setError(deleteError.message);
    return;
  }

  // Delete product image from Storage
  if (product.image_url) {
    const fileName = product.image_url.split("/").pop();

    if (fileName) {
      const { error: storageError } = await supabase.storage
        .from("product-images")
        .remove([fileName]);

      if (storageError) {
        console.error("IMAGE DELETE ERROR:", storageError);
      }
    }
  }

  // Remove product from the screen
  setProducts((currentProducts) =>
    currentProducts.filter(
      (item) => item.id !== product.id
    )
  );
}

  useEffect(() => {
    async function loadProducts() {
      const { data, error } = await supabase
        .from("products")
        .select(
          "id, name, slug, description, price, image_url, category_id, featured"
        )
        .order("id");

      if (error) {
        setError(error.message);
      } else {
        setProducts(data ?? []);
      }

      setLoading(false);
    }

    loadProducts();

    function handleProductAdded() {
      loadProducts();
    }

    window.addEventListener("product-added", handleProductAdded);

    return () => {
      window.removeEventListener("product-added", handleProductAdded);
    };
  }, []);

  if (loading) {
    return <p>Loading products...</p>;
  }

  if (error) {
    return <p>Error: {error}</p>;
  }

  if (products.length === 0) {
    return <p>No products found.</p>;
  }

    return (
    <div>
      <h2>Products</h2>

      {products.map((product) => (
        <div key={product.id} style={{ marginBottom: "30px" }}>
          {product.image_url && (
            <img
              src={product.image_url}
              alt={product.name}
              style={{
                width: "200px",
                height: "200px",
                objectFit: "cover",
                display: "block",
                marginBottom: "10px",
              }}
            />
          )}

          <strong>{product.name}</strong>
          <span> — ₹{product.price}</span>
          <span> — {product.slug}</span>
          <div style={{ marginTop: "10px" }}>
          <button
            type="button"
            onClick={() => setEditingProductId(product.id)}
          >
            Edit
          </button>

          <button
          type="button"
          onClick={() => handleDelete(product)}
          style={{ marginLeft: "10px" }}
        >
          Delete
        </button>

          {editingProductId === product.id && (
          <EditProductForm
            productId={product.id}
            onUpdated={() => {
              setEditingProductId(null);
              window.dispatchEvent(new Event("product-added"));
            }}
            onCancel={() => setEditingProductId(null)}
          />
        )}
        </div>
        </div>
      ))}
    </div>
  );
}