import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function formatDuration(totalSeconds: number) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  if (h > 0) return `${h} jam ${m} menit`;
  return `${m} menit`;
}

type Unlocked = {
  unlocked_at: string;
  achievements: { name: string; icon: string | null } | { name: string; icon: string | null }[] | null;
};

export default async function PublicProfile({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const supabase = await createClient();
  const [{ data: profile }, { data: { user } }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id,username,display_name,bio,xp,level,created_at,show_stats")
      .eq("username", username)
      .maybeSingle(),
    supabase.auth.getUser(),
  ]);
  if (!profile) notFound(); // profil privat orang lain juga tampil sebagai tidak ditemukan (RLS)

  const isMe = user?.id === profile.id;
  const showStats = profile.show_stats || isMe;
  const { data: statsRows } = showStats ? await supabase.rpc("profile_stats", { p_user: profile.id }) : { data: null };
  const stats = (statsRows as { total_seconds: number; games_played: number }[] | null)?.[0];

  const { data: unlockedRows } = showStats
    ? await supabase
        .from("user_achievements")
        .select("unlocked_at, achievements(name,icon)")
        .eq("user_id", profile.id)
        .not("unlocked_at", "is", null)
        .order("unlocked_at", { ascending: false })
        .limit(12)
    : { data: null };
  const badges = ((unlockedRows ?? []) as unknown as Unlocked[]).flatMap((u) =>
    u.achievements ? (Array.isArray(u.achievements) ? u.achievements : [u.achievements]) : [],
  );

  const base = 100 * (profile.level - 1) ** 2;
  const next = 100 * profile.level ** 2;
  const pct = Math.min(100, Math.round(((profile.xp - base) / (next - base)) * 100));

  return (
    <article className="max-w-xl">
      <h1 className="text-3xl font-bold">{profile.display_name ?? profile.username}</h1>
      <p className="text-muted">@{profile.username} · bergabung{" "}
        {new Date(profile.created_at).toLocaleDateString("id-ID", { year: "numeric", month: "long" })}
      </p>
      {profile.bio && <p className="mt-4">{profile.bio}</p>}
      {showStats && (
        <section className="mt-6 space-y-4 rounded-xl border border-border bg-surface p-4">
          <div>
            <div className="flex justify-between text-sm">
              <span>Level {profile.level}</span>
              <span className="text-muted">{profile.xp} / {next} XP</span>
            </div>
            <div className="mt-2 h-2 rounded-full bg-bg">
              <div className="h-2 rounded-full bg-accent" style={{ width: `${pct}%` }} />
            </div>
          </div>
          {stats && (
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-muted">Total waktu bermain</dt><dd className="font-semibold">{formatDuration(Number(stats.total_seconds))}</dd></div>
              <div><dt className="text-muted">Game dimainkan</dt><dd className="font-semibold">{Number(stats.games_played)}</dd></div>
            </dl>
          )}
        </section>
      )}
      {showStats && badges.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 text-sm font-semibold text-muted">Achievement</h2>
          <ul className="flex flex-wrap gap-2">
            {badges.map((b) => (
              <li key={b.name} className="rounded-full border border-border bg-surface px-3 py-1 text-sm">
                <span aria-hidden>{b.icon}</span> {b.name}
              </li>
            ))}
          </ul>
        </section>
      )}
      {isMe && (
        <div className="mt-6 flex gap-4 text-sm">
          <Link href="/achievements" className="text-brand">Semua achievement →</Link>
          <Link href="/settings" className="text-brand">Pengaturan akun →</Link>
        </div>
      )}
    </article>
  );
}
