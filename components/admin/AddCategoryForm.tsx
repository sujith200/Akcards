"use client";

import { FormEvent, useState } from "react";
import { supabase } from "../../lib/supabase";

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function AddCategoryForm() {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");
    setSaving(true);

    const slug = createSlug(name);

    const { error } = await supabase.from("categories").insert({
      name: name.trim(),
      slug,
      icon: icon.trim() || null,
    });

    setSaving(false);

    if (error) {
      setError(error.message);
      return;
    }

    setName("");
    setIcon("");
    setSuccess("Category added successfully.");

    window.dispatchEvent(new Event("category-added"));
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Add Category</h2>

      <input
        type="text"
        placeholder="Category name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        required
      />

      <input
        type="text"
        placeholder="Icon"
        value={icon}
        onChange={(event) => setIcon(event.target.value)}
      />

      {error && <p>{error}</p>}
      {success && <p>{success}</p>}

      <button type="submit" disabled={saving}>
        {saving ? "Saving..." : "Add Category"}
      </button>
    </form>
  );
}