import Link from "next/link";
import GameCard from "@/components/games/GameCard";
import GameGrid from "@/components/games/GameGrid";
import { getGames, getRecentGames } from "@/lib/games";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const [games, recent] = await Promise.all([
    getGames().then((g) => g.slice(0, 8)),
    user ? getRecentGames(user.id, 4) : Promise.resolve([]),
  ]);

  return (
    <>
      <section className="rounded-2xl border border-border bg-surface px-4 py-10 text-center sm:px-6 sm:py-14">
        <h1 className="text-3xl font-extrabold sm:text-4xl">Main. Simpan progres. Bersaing.</h1>
        <p className="mx-auto mt-3 max-w-xl text-muted">
          Platform game browser gratis: temukan game, mainkan langsung, dan kumpulkan achievement serta XP.
        </p>
        <Link href="/games" className="mt-6 inline-block rounded-lg bg-brand px-6 py-2.5 font-medium text-white">
          Jelajahi Game
        </Link>
      </section>

      {recent.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-bold">Terakhir Dimainkan</h2>
          <GameGrid>{recent.map((g) => <GameCard key={g.slug} game={g} />)}</GameGrid>
        </section>
      )}

      <section className="mt-10">
        <h2 className="mb-4 text-xl font-bold">Game Terbaru</h2>
        {games.length === 0 ? (
          <p className="text-muted">Belum ada game yang dipublikasikan.</p>
        ) : (
          <GameGrid>{games.map((g) => <GameCard key={g.slug} game={g} />)}</GameGrid>
        )}
      </section>
    </>
  );
}
