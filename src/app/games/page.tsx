import GameCard from "@/components/games/GameCard";
import { games } from "@/lib/games";

export const metadata = { title: "Katalog Game — Mufa Games" };

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kategori?: string }>;
}) {
  const { q = "", kategori = "" } = await searchParams;
  const list = games.filter(
    (g) =>
      g.status === "published" &&
      g.title.toLowerCase().includes(q.toLowerCase()) &&
      (!kategori || g.category === kategori),
  );
  const categories = [...new Set(games.map((g) => g.category))];

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Katalog Game</h1>
      <form className="mb-6 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Cari judul game…" aria-label="Cari judul game"
          className="min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 py-2" />
        <select name="kategori" defaultValue={kategori} aria-label="Kategori"
          className="rounded-lg border border-border bg-surface px-3 py-2">
          <option value="">Semua kategori</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button className="rounded-lg bg-brand px-4 py-2 text-white">Cari</button>
      </form>
      {list.length === 0 ? (
        <p className="text-muted">Tidak ada game yang cocok.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((g) => <GameCard key={g.slug} game={g} />)}
        </div>
      )}
    </>
  );
}
