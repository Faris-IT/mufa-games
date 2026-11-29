import { notFound } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import GameForm from "@/components/admin/GameForm";

export default async function EditGame({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = await getAdmin();
  if (!admin) notFound();
  const { supabase } = admin;
  const [{ data: game }, { data: categories }, { data: gc }] = await Promise.all([
    supabase.from("games").select("*").eq("id", id).maybeSingle(),
    supabase.from("categories").select("id,name").order("name"),
    supabase.from("game_categories").select("category_id").eq("game_id", id),
  ]);
  if (!game) notFound();
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Edit: {game.title}</h1>
      <GameForm game={game} categories={categories ?? []} selected={(gc ?? []).map((r) => r.category_id)} />
    </>
  );
}
