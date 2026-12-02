import Link from "next/link";
import { notFound } from "next/navigation";
import GamePlayer from "@/components/games/GamePlayer";
import { getGame } from "@/lib/games";
import { createClient } from "@/lib/supabase/server";

export default async function PlayPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = await getGame(slug);
  if (!game) notFound();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <Link href={`/games/${game.slug}`} className="text-sm text-muted hover:text-text">← Kembali</Link>
        <h1 className="font-semibold">{game.title}</h1>
      </div>
      <GamePlayer src={game.play_url} title={game.title} gameId={game.id} slug={game.slug} track={!!user} />
      {!user && (
        <p className="mt-3 text-sm text-muted">
          <Link href="/login" className="text-brand">Masuk</Link> agar waktu bermain, skor, dan XP-mu tersimpan.
        </p>
      )}
    </div>
  );
}
