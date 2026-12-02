import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Leaderboard — Mufa Games" };

const periods = [["all_time", "Semua waktu"], ["weekly", "Mingguan"], ["monthly", "Bulanan"]] as const;
type Entry = { rank_no: number; username: string; best_score: number };
type Row = { rank: number; username: string; value: number; sub?: string };

const chip = (active: boolean) =>
  `shrink-0 rounded-full border px-3 py-1 text-sm ${active ? "border-brand text-text" : "border-border text-muted hover:text-text"}`;

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ game?: string; period?: string }>;
}) {
  const sp = await searchParams;
  const period = periods.some(([k]) => k === sp.period) ? (sp.period as string) : "all_time";
  const supabase = await createClient();
  const { data: games } = await supabase
    .from("games").select("id,slug,title,leaderboard_trusted").eq("status", "published").order("title");
  const game = games?.find((g) => g.slug === sp.game) ?? null;
  const { data: { user } } = await supabase.auth.getUser();

  let rows: Row[] = [];
  let me: { rank_no: number; best_score: number } | null = null;

  if (!game) {
    const { data } = await supabase
      .from("profiles").select("username,xp,level")
      .eq("is_public", true).eq("is_banned", false).order("xp", { ascending: false }).limit(50);
    rows = (data ?? []).map((p, i) => ({ rank: i + 1, username: p.username, value: p.xp, sub: `Level ${p.level}` }));
  } else if (game.leaderboard_trusted) {
    const { data } = await supabase.rpc("get_leaderboard", { p_game_id: game.id, p_period: period, p_limit: 50 });
    rows = ((data ?? []) as Entry[]).map((r) => ({ rank: Number(r.rank_no), username: r.username, value: Number(r.best_score) }));
    if (user) {
      const { data: m } = await supabase.rpc("get_my_rank", { p_game_id: game.id, p_period: period });
      me = (m as { rank_no: number; best_score: number }[] | null)?.[0] ?? null;
    }
  }

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Leaderboard</h1>

      <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
        <Link href="/leaderboard" className={chip(!game)}>Global (XP)</Link>
        {(games ?? []).map((g) => (
          <Link key={g.id} href={`/leaderboard?game=${g.slug}`} className={chip(game?.id === g.id)}>{g.title}</Link>
        ))}
      </div>

      {game && (
        <div className="mb-4 flex gap-2">
          {periods.map(([k, label]) => (
            <Link key={k} href={`/leaderboard?game=${game.slug}&period=${k}`} className={chip(period === k)}>{label}</Link>
          ))}
        </div>
      )}

      {game && !game.leaderboard_trusted && (
        <p className="rounded-xl border border-border bg-surface p-4 text-sm text-muted">
          Game ini belum memiliki validasi skor yang memadai, jadi peringkat kompetitifnya belum ditampilkan.
        </p>
      )}

      {me && (
        <p className="mb-3 rounded-xl border border-accent/50 bg-surface p-3 text-sm">
          Posisimu: <strong>#{Number(me.rank_no)}</strong> · skor terbaik {Number(me.best_score).toLocaleString("id-ID")}
        </p>
      )}

      {(!game || game.leaderboard_trusted) &&
        (rows.length === 0 ? (
          <p className="text-muted">Belum ada data peringkat.</p>
        ) : (
          <ol className="divide-y divide-border rounded-xl border border-border bg-surface">
            {rows.map((r) => (
              <li key={`${r.rank}-${r.username}`} className="flex items-center gap-3 px-4 py-3">
                <span className="w-8 text-center font-bold text-muted">{r.rank}</span>
                <Link href={`/u/${r.username}`} className="min-w-0 flex-1 truncate hover:text-brand">@{r.username}</Link>
                {r.sub && <span className="text-xs text-muted">{r.sub}</span>}
                <span className="font-semibold text-accent">
                  {r.value.toLocaleString("id-ID")} {game ? "" : "XP"}
                </span>
              </li>
            ))}
          </ol>
        ))}
    </>
  );
}
