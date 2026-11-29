import Link from "next/link";
import { notFound } from "next/navigation";
import { getGame } from "@/lib/games";

export default async function PlayPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = await getGame(slug);
  if (!game) notFound();
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <Link href={`/games/${game.slug}`} className="text-sm text-muted hover:text-text">← Kembali</Link>
        <h1 className="font-semibold">{game.title}</h1>
      </div>
      <iframe
        src={game.play_url}
        title={game.title}
        allowFullScreen
        sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-popups"
        className="aspect-video w-full rounded-xl border border-border bg-black"
      />
    </div>
  );
}
