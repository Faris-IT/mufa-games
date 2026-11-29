import { notFound } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import GameForm from "@/components/admin/GameForm";

export default async function NewGame() {
  const admin = await getAdmin();
  if (!admin) notFound();
  const { data: categories } = await admin.supabase.from("categories").select("id,name").order("name");
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Tambah game</h1>
      <GameForm categories={categories ?? []} selected={[]} />
    </>
  );
}
