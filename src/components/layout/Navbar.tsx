import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/features/auth/actions";

export default async function Navbar() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = user
    ? await supabase.from("profiles").select("username,role").eq("id", user.id).maybeSingle()
    : { data: null };

  return (
    <header className="sticky top-0 z-10 border-b border-border bg-bg/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold text-brand">
          Mufa<span className="text-accent">Games</span>
        </Link>
        <ul className="flex items-center gap-5 text-sm text-muted">
          <li><Link href="/games" className="hover:text-text">Game</Link></li>
          {user && <li><Link href="/favorites" className="hover:text-text">Favorit</Link></li>}
          <li><Link href="/about" className="hover:text-text">Tentang</Link></li>
          {profile?.role === "admin" && <li><Link href="/admin" className="text-accent hover:text-text">Admin</Link></li>}
        </ul>
        {user ? (
          <div className="flex items-center gap-3 text-sm">
            <Link href="/profile" className="hover:text-brand">@{profile?.username ?? "profil"}</Link>
            <form action={logout}>
              <button className="rounded-lg border border-border px-3 py-1.5 text-muted hover:text-text">Keluar</button>
            </form>
          </div>
        ) : (
          <Link href="/login" className="rounded-lg bg-brand px-4 py-1.5 text-sm font-medium text-white hover:opacity-90">
            Masuk
          </Link>
        )}
      </nav>
    </header>
  );
}
