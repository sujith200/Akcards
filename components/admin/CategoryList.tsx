"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type Category = {
  id: number;
  name: string;
  slug: string;
  icon: string | null;
};

export default function CategoryList() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCategories() {
      const { data, error } = await supabase
        .from("categories")
        .select("id, name, slug, icon")
        .order("id");

      if (error) {
        setError(error.message);
      } else {
        setCategories(data ?? []);
      }

      setLoading(false);
    }

    loadCategories();

    function handleCategoryAdded() {
      loadCategories();
    }

    window.addEventListener("category-added", handleCategoryAdded);

    return () => {
      window.removeEventListener("category-added", handleCategoryAdded);
    };
  }, []);

  if (loading) {
    return <p>Loading categories...</p>;
  }

  if (error) {
    return <p>Error: {error}</p>;
  }

  if (categories.length === 0) {
    return <p>No categories found.</p>;
  }

  return (
    <div>
      <h2>Categories</h2>

      {categories.map((category) => (
        <div key={category.id}>
          <strong>{category.name}</strong>
          <span> — {category.slug}</span>
          {category.icon && <span> {category.icon}</span>}
        </div>
      ))}
    </div>
  );
}