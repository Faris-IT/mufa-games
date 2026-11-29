import { notFound } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { deleteCategory } from "@/features/admin/actions";
import AddCategoryForm from "@/components/admin/AddCategoryForm";

export default async function AdminCategories() {
  const admin = await getAdmin();
  if (!admin) notFound();
  const { data: categories } = await admin.supabase.from("categories").select("id,slug,name").order("name");
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Kategori</h1>
      <div className="grid gap-8 md:grid-cols-2">
        <ul className="divide-y divide-border rounded-xl border border-border bg-surface">
          {(categories ?? []).length === 0 && <li className="px-4 py-3 text-muted">Belum ada kategori.</li>}
          {(categories ?? []).map((c) => (
            <li key={c.id} className="flex items-center justify-between px-4 py-3">
              <span>{c.name} <span className="text-xs text-muted">/{c.slug}</span></span>
              <form action={deleteCategory}>
                <input type="hidden" name="id" value={c.id} />
                <button className="text-sm text-red-400 hover:underline">Hapus</button>
              </form>
            </li>
          ))}
        </ul>
        <AddCategoryForm />
      </div>
    </>
  );
}
