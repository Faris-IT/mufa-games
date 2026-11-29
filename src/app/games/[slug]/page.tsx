import Link from "next/link";
import { notFound } from "next/navigation";
import { getGame } from "@/lib/games";

export default async function GameDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game) notFound();
  return (
    <article className="max-w-2xl">
      <h1 className="text-3xl font-bold">{game.title}</h1>
      <p className="mt-2 text-muted">{game.description}</p>
      <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
        <dt className="text-muted">Kategori</dt><dd>{game.category}</dd>
        <dt className="text-muted">Teknologi</dt><dd>{game.tech}</dd>
      </dl>
      <Link href={`/play/${game.slug}`} className="mt-6 inline-block rounded-lg bg-brand px-6 py-2.5 font-medium text-white">
        ▶ Main
      </Link>
    </article>
  );
}
