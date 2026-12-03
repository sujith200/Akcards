import ProductList from "../../components/admin/ProductList";
import AddProductForm from "../../components/admin/AddProductForm";
import CategoryList from "../../components/admin/CategoryList";
import LogoutButton from "../../components/admin/LogoutButton";
import AddCategoryForm from "../../components/admin/AddCategoryForm";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../lib/supabase-server";

export default async function AdminPage() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  return (
    <main style={{ padding: "40px" }}>
      <h1>AK CARDS Admin</h1>

      <p>Welcome, {user.email}</p>

      <LogoutButton />

      <AddCategoryForm />

      <AddProductForm />

      <CategoryList />

      <ProductList />
    </main>
  );
}