import Link from "next/link";
import type { Game } from "@/lib/games";

export default function GameCard({ game }: { game: Game }) {
  return (
    <Link href={`/games/${game.slug}`}
      className="group rounded-xl border border-border bg-surface p-4 transition hover:border-brand">
      <div className="mb-3 grid h-32 place-items-center rounded-lg bg-bg text-3xl font-bold text-brand">
        {game.title.slice(0, 1)}
      </div>
      <h3 className="font-semibold group-hover:text-brand">{game.title}</h3>
      <p className="mt-1 line-clamp-2 text-sm text-muted">{game.description}</p>
      {game.categories[0] && (
        <span className="mt-3 inline-block rounded-full border border-border px-2 py-0.5 text-xs text-muted">
          {game.categories[0]}
        </span>
      )}
    </Link>
  );
}
