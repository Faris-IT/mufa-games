export const metadata = { title: "Tentang — Mufa Games" };

const features = [
  ["Main langsung", "Game berjalan di browser, di desktop maupun HP, tanpa instalasi."],
  ["Progres tersimpan", "Akun gratis menyimpan waktu bermain, XP, dan level."],
  ["Profil pemain", "Profil publik dengan pengaturan privasi yang kamu kendalikan."],
  ["Gratis", "Seluruh fitur inti dapat dipakai tanpa pembayaran."],
];

export default function AboutPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="mb-3 text-2xl font-bold">Tentang Mufa Games</h1>
      <p className="text-muted">
        Mufa Games adalah platform game berbasis web yang memungkinkan pengunjung menemukan,
        memainkan, dan menyimpan progres berbagai game melalui satu tempat.
      </p>
      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        {features.map(([t, d]) => (
          <div key={t} className="rounded-xl border border-border bg-surface p-4">
            <dt className="font-semibold">{t}</dt>
            <dd className="mt-1 text-sm text-muted">{d}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
