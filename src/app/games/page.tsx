import GameCard from "@/components/games/GameCard";
import GameGrid from "@/components/games/GameGrid";
import { getGames } from "@/lib/games";

export const metadata = { title: "Katalog Game — Mufa Games" };

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kategori?: string }>;
}) {
  const { q = "", kategori = "" } = await searchParams;
  const all = await getGames();
  const categories = [...new Set(all.flatMap((g) => g.categories))].sort();
  const list = all.filter(
    (g) => g.title.toLowerCase().includes(q.toLowerCase()) && (!kategori || g.categories.includes(kategori)),
  );

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Katalog Game</h1>
      <form className="mb-6 grid grid-cols-2 gap-2 sm:flex">
        <input name="q" defaultValue={q} placeholder="Cari judul game…" aria-label="Cari judul game"
          className="col-span-2 min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 py-2" />
        <select name="kategori" defaultValue={kategori} aria-label="Kategori"
          className="rounded-lg border border-border bg-surface px-3 py-2">
          <option value="">Semua kategori</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button className="rounded-lg bg-brand px-4 py-2 text-white">Cari</button>
      </form>
      {list.length === 0 ? (
        <p className="text-muted">{all.length === 0 ? "Belum ada game yang dipublikasikan." : "Tidak ada game yang cocok."}</p>
      ) : (
        <GameGrid>{list.map((g) => <GameCard key={g.slug} game={g} />)}</GameGrid>
      )}
    </>
  );
}
