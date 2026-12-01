"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export default function MobileMenu({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();

  // Tutup menu setiap kali pindah halaman
  useEffect(() => {
    ref.current?.removeAttribute("open");
  }, [pathname]);

  return (
    <details ref={ref} className="relative md:hidden">
      <summary
        aria-label="Menu"
        className="grid size-9 cursor-pointer list-none place-items-center rounded-lg border border-border text-muted hover:text-text [&::-webkit-details-marker]:hidden"
      >
        <span aria-hidden>☰</span>
      </summary>
      <div className="absolute right-0 top-11 z-20 w-56 space-y-1 rounded-xl border border-border bg-surface p-2 shadow-lg">
        {children}
      </div>
    </details>
  );
}
