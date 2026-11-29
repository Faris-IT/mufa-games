import Link from "next/link";
import GameCard from "@/components/games/GameCard";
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
      <section className="rounded-2xl border border-border bg-surface px-6 py-14 text-center">
        <h1 className="text-4xl font-extrabold">Main. Simpan progres. Bersaing.</h1>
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
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recent.map((g) => <GameCard key={g.slug} game={g} />)}
          </div>
        </section>
      )}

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
