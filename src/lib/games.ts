// Sementara: data lokal. Fase 3 akan memindahkannya ke tabel `games` di Supabase.
export type Game = {
  slug: string;
  title: string;
  description: string;
  category: string;
  tech: string;
  playUrl: string; // path di /public/games/<slug>/index.html
  status: "published" | "draft";
};

export const games: Game[] = [
  { slug: "mufa-snack", title: "Mufa Snack", description: "Game ular klasik dengan 12 mode.", category: "Arcade", tech: "Canvas 2D", playUrl: "/games/mufa-snack/index.html", status: "published" },
  { slug: "mufa-circuit", title: "Mufa Circuit", description: "Puzzle logika sirkuit.", category: "Puzzle", tech: "HTML/CSS/JS", playUrl: "/games/mufa-circuit/index.html", status: "published" },
  { slug: "mufa-colony", title: "Mufa Colony", description: "Simulasi dan strategi koloni.", category: "Strategi", tech: "HTML/CSS/JS", playUrl: "/games/mufa-colony/index.html", status: "published" },
  { slug: "mufa-arena", title: "Mufa Arena", description: "Arcade action dan survival.", category: "Action", tech: "Canvas 2D", playUrl: "/games/mufa-arena/index.html", status: "published" },
  { slug: "mufa-velocity", title: "Mufa Velocity", description: "Balapan arcade top-down.", category: "Racing", tech: "Canvas 2D", playUrl: "/games/mufa-velocity/index.html", status: "published" },
];

export const getGame = (slug: string) => games.find((g) => g.slug === slug);
