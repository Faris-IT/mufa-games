import Link from "next/link";
import { redirect } from "next/navigation";
import GameCard from "@/components/games/GameCard";
import { getFavoriteGames } from "@/lib/games";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Favorit — Mufa Games" };

export default async function FavoritesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const games = await getFavoriteGames(user.id);
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Game Favorit</h1>
      {games.length === 0 ? (
        <p className="text-muted">Belum ada favorit. <Link href="/games" className="text-brand">Jelajahi game</Link></p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {games.map((g) => <GameCard key={g.slug} game={g} />)}
        </div>
      )}
    </>
  );
}
