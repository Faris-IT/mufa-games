import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/features/auth/actions";
import { getTheme } from "@/lib/theme";
import ThemeToggle from "./ThemeToggle";
import MobileMenu from "./MobileMenu";

export default async function Navbar() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = user
    ? await supabase.from("profiles").select("username,role").eq("id", user.id).maybeSingle()
    : { data: null };
  const theme = await getTheme();

  const links = [
    { href: "/games", label: "Game" },
    { href: "/leaderboard", label: "Leaderboard" },
    { href: "/achievements", label: "Achievement" },
    ...(user ? [{ href: "/favorites", label: "Favorit" }] : []),
    { href: "/about", label: "Tentang" },
    ...(profile?.role === "admin" ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  return (
    <header className="sticky top-0 z-10 border-b border-border bg-bg/80 backdrop-blur">
      <nav aria-label="Navigasi utama" className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="text-lg font-bold text-brand">
          Mufa<span className="text-accent">Games</span>
        </Link>

        <ul className="hidden items-center gap-5 text-sm text-muted md:flex">
          {links.map((l) => (
            <li key={l.href}><Link href={l.href} className="hover:text-text">{l.label}</Link></li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <ThemeToggle initial={theme} />

          <div className="hidden items-center gap-3 text-sm md:flex">
            {user ? (
              <>
                <Link href="/profile" className="hover:text-brand">@{profile?.username ?? "profil"}</Link>
                <form action={logout}>
                  <button className="rounded-lg border border-border px-3 py-1.5 text-muted hover:text-text">Keluar</button>
                </form>
              </>
            ) : (
              <Link href="/login" className="rounded-lg bg-brand px-4 py-1.5 font-medium text-white hover:opacity-90">Masuk</Link>
            )}
          </div>

          <MobileMenu>
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="block rounded-lg px-3 py-2 text-sm hover:bg-bg">{l.label}</Link>
            ))}
            <div className="my-1 border-t border-border" />
            {user ? (
              <>
                <Link href="/profile" className="block rounded-lg px-3 py-2 text-sm hover:bg-bg">@{profile?.username ?? "profil"}</Link>
                <Link href="/settings" className="block rounded-lg px-3 py-2 text-sm hover:bg-bg">Pengaturan</Link>
                <form action={logout}>
                  <button className="block w-full rounded-lg px-3 py-2 text-left text-sm text-muted hover:bg-bg">Keluar</button>
                </form>
              </>
            ) : (
              <Link href="/login" className="block rounded-lg bg-brand px-3 py-2 text-center text-sm font-medium text-white">Masuk</Link>
            )}
          </MobileMenu>
        </div>
      </nav>
    </header>
  );
}
