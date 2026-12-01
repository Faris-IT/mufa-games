import Link from "next/link";
import type { Game } from "@/lib/games";

export default function GameCard({ game }: { game: Game }) {
  return (
    <Link href={`/games/${game.slug}`}
      className="group flex flex-col rounded-xl border border-border bg-surface p-3 transition hover:-translate-y-0.5 hover:border-brand sm:p-4">
      <div className="mb-3 grid h-24 place-items-center rounded-lg bg-bg text-3xl font-bold text-brand sm:h-32">
        {game.title.slice(0, 1)}
      </div>
      <h3 className="truncate font-semibold group-hover:text-brand">{game.title}</h3>
      <p className="mt-1 line-clamp-2 text-sm text-muted">{game.description}</p>
      {game.categories[0] && (
        <span className="mt-3 w-fit rounded-full border border-border px-2 py-0.5 text-xs text-muted">
          {game.categories[0]}
        </span>
      )}
    </Link>
  );
}
