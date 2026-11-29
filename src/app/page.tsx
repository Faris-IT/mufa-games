import Link from "next/link";
import GameCard from "@/components/games/GameCard";
import { getGames } from "@/lib/games";

export default async function HomePage() {
  const games = (await getGames()).slice(0, 8);
  return (
    <>
      <section className="rounded-2xl border border-border bg-surface px-6 py-14 text-center">
        <h1 className="text-4xl font-extrabold">Main. Simpan progres. Bersaing.</h1>
        <p className="mx-auto mt-3 max-w-xl text-muted">
          Platform game browser gratis: temukan game, mainkan langsung, dan kumpulkan achievement serta XP.
        </p>
        <Link href="/games" className="mt-6 inline-block rounded-lg bg-brand px-6 py-2.5 font-medium text-white">
          Jelajahi Game
        </Link>
      </section>
      <section className="mt-10">
        <h2 className="mb-4 text-xl font-bold">Game Terbaru</h2>
        {games.length === 0 ? (
          <p className="text-muted">Belum ada game yang dipublikasikan.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {games.map((g) => <GameCard key={g.slug} game={g} />)}
          </div>
        )}
      </section>
    </>
  );
}
