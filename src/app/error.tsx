"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-bold">Terjadi kesalahan</h1>
      <p className="mt-2 text-muted">Coba muat ulang halaman ini.</p>
      <button onClick={reset} className="mt-6 rounded-lg bg-brand px-5 py-2 text-white">Coba lagi</button>
    </div>
  );
}
