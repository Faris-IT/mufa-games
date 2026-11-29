import Link from "next/link";

const links = [
  { href: "/games", label: "Game" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/achievements", label: "Achievement" },
  { href: "/about", label: "Tentang" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-bg/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold text-brand">
          Mufa<span className="text-accent">Games</span>
        </Link>
        <ul className="flex items-center gap-5 text-sm text-muted">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="hover:text-text">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href="/login"
          className="rounded-lg bg-brand px-4 py-1.5 text-sm font-medium text-white hover:opacity-90"
        >
          Masuk
        </Link>
      </nav>
    </header>
  );
}
