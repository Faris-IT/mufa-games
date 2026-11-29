import { notFound } from "next/navigation";
import { getAdmin } from "@/lib/auth";

export default async function AdminHome() {
  const admin = await getAdmin();
  if (!admin) notFound();
  const count = (t: string) => admin.supabase.from(t).select("*", { count: "exact", head: true });
  const [games, players, sessions] = await Promise.all([count("games"), count("profiles"), count("game_sessions")]);
  const stats = [
    ["Total game", games.count], ["Total pemain", players.count], ["Total sesi bermain", sessions.count],
  ];
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(([label, n]) => (
          <div key={label as string} className="rounded-xl border border-border bg-surface p-4">
            <p className="text-sm text-muted">{label}</p>
            <p className="text-3xl font-bold">{n ?? 0}</p>
          </div>
        ))}
      </div>
    </>
  );
}
