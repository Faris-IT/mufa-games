"use client";

import { useEffect, useRef, useState } from "react";

type Props = { src: string; title: string; gameId: string; track: boolean };

export default function GamePlayer({ src, title, gameId, track }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState(false);
  const [canFull, setCanFull] = useState(false);

  // Layar penuh
  useEffect(() => {
    setCanFull(document.fullscreenEnabled);
    const onChange = () => setFull(document.fullscreenElement === box.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // Pencatatan waktu bermain (hanya untuk pengguna yang login)
  useEffect(() => {
    if (!track) return;
    let sid: string | null = null;

    const post = (payload: object, beacon = false) =>
      beacon
        ? navigator.sendBeacon("/api/sessions", new Blob([JSON.stringify(payload)], { type: "application/json" }))
        : fetch("/api/sessions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
            keepalive: true,
          });

    (async () => {
      try {
        const res = await post({ gameId });
        if (res instanceof Response && res.ok) sid = (await res.json()).sessionId ?? null;
      } catch {
        /* pencatatan gagal tidak boleh mengganggu permainan */
      }
    })();

    const timer = setInterval(() => {
      if (sid && document.visibilityState === "visible") post({ sessionId: sid });
    }, 30_000);
    const onHidden = () => {
      if (sid && document.visibilityState === "hidden") post({ sessionId: sid }, true);
    };
    const onPageHide = () => sid && post({ sessionId: sid }, true);

    document.addEventListener("visibilitychange", onHidden);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onHidden);
      window.removeEventListener("pagehide", onPageHide);
      if (sid) post({ sessionId: sid }, true);
    };
  }, [gameId, track]);

  const toggle = () => (full ? document.exitFullscreen() : box.current?.requestFullscreen());

  return (
    <div ref={box} className={`flex flex-col bg-bg ${full ? "h-screen" : "h-[calc(100dvh-11rem)] min-h-80"}`}>
      {canFull && (
        <div className="mb-2 flex justify-end">
          <button onClick={toggle} className="rounded-lg border border-border px-3 py-1 text-sm text-muted hover:text-text">
            {full ? "Keluar layar penuh" : "Layar penuh"}
          </button>
        </div>
      )}
      <iframe
        src={src}
        title={title}
        allow="fullscreen; gamepad; autoplay"
        allowFullScreen
        sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-popups"
        className="min-h-0 w-full flex-1 rounded-xl border border-border bg-black"
      />
    </div>
  );
}
