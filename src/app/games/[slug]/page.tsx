import Link from "next/link";
import { notFound } from "next/navigation";
import { getGame } from "@/lib/games";
import { createClient } from "@/lib/supabase/server";
import { toggleFavorite } from "@/features/games/actions";

export default async function GameDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = await getGame(slug);
  if (!game) notFound();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: fav } = user
    ? await supabase.from("user_favorites").select("game_id").eq("user_id", user.id).eq("game_id", game.id).maybeSingle()
    : { data: null };

  const rows: [string, string | null][] = [
    ["Kategori", game.categories.join(", ") || null],
    ["Developer", game.developer],
    ["Teknologi", game.tech],
    ["Kontrol", game.controls],
    ["Versi", game.version],
  ];
  return (
    <article className="max-w-2xl">
      <h1 className="text-3xl font-bold">{game.title}</h1>
      <p className="mt-2 text-muted">{game.description}</p>
      <dl className="mt-4 grid grid-cols-[8rem_1fr] gap-2 text-sm">
        {rows.filter(([, v]) => v).map(([k, v]) => (
          <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={`/play/${game.slug}`} className="rounded-lg bg-brand px-6 py-2.5 font-medium text-white">▶ Main</Link>
        {user ? (
          <form action={toggleFavorite}>
            <input type="hidden" name="game_id" value={game.id} />
            <input type="hidden" name="slug" value={game.slug} />
            <button className="rounded-lg border border-border px-6 py-2.5 text-muted hover:text-text">
              {fav ? "♥ Favorit" : "♡ Tambah favorit"}
            </button>
          </form>
        ) : (
          <Link href="/login" className="rounded-lg border border-border px-6 py-2.5 text-muted hover:text-text">
            ♡ Masuk untuk favorit
          </Link>
        )}
        {game.repo_url && (
          <a href={game.repo_url} className="rounded-lg border border-border px-6 py-2.5 text-muted hover:text-text">Source code</a>
        )}
      </div>
    </article>
  );
}
