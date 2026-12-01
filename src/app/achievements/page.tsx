import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Achievement — Mufa Games" };

const rarityStyle: Record<string, string> = {
  common: "text-muted border-border",
  rare: "text-sky-400 border-sky-400/40",
  epic: "text-purple-400 border-purple-400/40",
  legendary: "text-amber-400 border-amber-400/40",
};

export default async function AchievementsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) await supabase.rpc("check_achievements"); // segarkan progres sebelum ditampilkan

  const { data: list } = await supabase
    .from("achievements")
    .select("id,name,description,category,rarity,xp_reward,icon,condition")
    .eq("is_active", true).is("game_id", null).order("xp_reward");

  const mineRes = user
    ? await supabase.from("user_achievements").select("achievement_id,progress,unlocked_at").eq("user_id", user.id)
    : null;
  const mine = new Map((mineRes?.data ?? []).map((m) => [m.achievement_id, m]));
  const total = list?.length ?? 0;
  const done = (list ?? []).filter((a) => mine.get(a.id)?.unlocked_at).length;

  return (
    <>
      <h1 className="text-2xl font-bold">Achievement</h1>
      <p className="mb-6 mt-1 text-sm text-muted">
        {user ? `${done} dari ${total} terbuka` : <><Link href="/login" className="text-brand">Masuk</Link> untuk melacak progresmu.</>}
      </p>
      {total === 0 ? (
        <p className="text-muted">Belum ada achievement.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list!.map((a) => {
            const m = mine.get(a.id);
            const target = Number((a.condition as { target?: number } | null)?.target ?? 0);
            const progress = m?.progress ?? 0;
            const unlocked = !!m?.unlocked_at;
            const pct = target > 0 ? Math.min(100, Math.round((progress / target) * 100)) : 0;
            return (
              <article key={a.id} className={`rounded-xl border bg-surface p-4 ${unlocked ? "border-accent/60" : "border-border"}`}>
                <div className="flex items-start gap-3">
                  <span aria-hidden className={`text-3xl ${unlocked ? "" : "opacity-40 grayscale"}`}>{a.icon}</span>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-semibold">{a.name}</h2>
                    <p className="text-sm text-muted">{a.description}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className={`rounded-full border px-2 py-0.5 ${rarityStyle[a.rarity] ?? rarityStyle.common}`}>{a.rarity}</span>
                  <span className="text-accent">+{a.xp_reward} XP</span>
                </div>
                {unlocked ? (
                  <p className="mt-3 text-xs text-accent">
                    Terbuka {new Date(m!.unlocked_at!).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
                  </p>
                ) : user && target > 0 ? (
                  <div className="mt-3">
                    <div className="h-1.5 rounded-full bg-bg"><div className="h-1.5 rounded-full bg-brand" style={{ width: `${pct}%` }} /></div>
                    <p className="mt-1 text-xs text-muted">{progress} / {target}</p>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
