import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-border py-6 text-sm text-muted">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 sm:flex-row">
        <p>© {new Date().getFullYear()} Mufa Games</p>
        <nav aria-label="Footer" className="flex gap-4">
          <Link href="/games" className="hover:text-text">Game</Link>
          <Link href="/about" className="hover:text-text">Tentang</Link>
        </nav>
      </div>
    </footer>
  );
}
