import type { Metadata, Viewport } from "next";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { getTheme } from "@/lib/theme";

export const metadata: Metadata = {
  title: "Mufa Games — Platform Game Browser",
  description: "Temukan, mainkan, dan simpan progres game browser dalam satu tempat. Gratis.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const theme = await getTheme();
  return (
    <html lang="id" data-theme={theme}>
      <body className="flex min-h-screen flex-col antialiased">
        <a
          href="#konten"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-3 focus:py-2 focus:text-white"
        >
          Lewati ke konten
        </a>
        <Navbar />
        <main id="konten" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
