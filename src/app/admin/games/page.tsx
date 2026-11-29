import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdmin } from "@/lib/auth";

export default async function AdminGames() {
  const admin = await getAdmin();
  if (!admin) notFound();
  const { data: games } = await admin.supabase
    .from("games").select("id,slug,title,status,is_featured").order("created_at", { ascending: false });
  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Game</h1>
        <Link href="/admin/games/new" className="rounded-lg bg-brand px-4 py-2 text-sm text-white">+ Tambah game</Link>
      </div>
      {!games?.length ? (
        <p className="text-muted">Belum ada game.</p>
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border bg-surface">
          {games.map((g) => (
            <li key={g.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <Link href={`/admin/games/${g.id}`} className="font-medium hover:text-brand">{g.title}</Link>
                <p className="text-xs text-muted">/{g.slug}{g.is_featured && " · unggulan"}</p>
              </div>
              <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted">{g.status}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
