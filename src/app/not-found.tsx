import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="text-5xl font-extrabold text-brand">404</p>
      <h1 className="mt-3 text-2xl font-bold">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-muted">Halaman yang kamu cari tidak ada atau sudah dipindahkan.</p>
      <Link href="/" className="mt-6 inline-block rounded-lg bg-brand px-5 py-2 text-white">Ke beranda</Link>
    </div>
  );
}
