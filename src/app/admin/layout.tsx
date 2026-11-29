import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdmin } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await getAdmin())) notFound();
  return (
    <div>
      <nav className="mb-6 flex gap-5 border-b border-border pb-3 text-sm">
        <Link href="/admin" className="font-semibold text-brand">Admin</Link>
        <Link href="/admin/games" className="text-muted hover:text-text">Game</Link>
        <Link href="/admin/categories" className="text-muted hover:text-text">Kategori</Link>
      </nav>
      {children}
    </div>
  );
}
