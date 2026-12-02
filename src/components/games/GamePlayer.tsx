"use client";

import { useEffect, useRef, useState } from "react";

type Props = { src: string; title: string; gameId: string; slug: string; track: boolean };
type Result = { ok: boolean; data: unknown };

export default function GamePlayer({ src, title, gameId, slug, track }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [full, setFull] = useState(false);
  const [canFull, setCanFull] = useState(false);

  // Layar penuh
  useEffect(() => {
    setCanFull(document.fullscreenEnabled);
    const onChange = () => setFull(document.fullscreenElement === box.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // Jembatan SDK: game (iframe) <-> platform lewat postMessage.
  // Hanya pesan dari iframe ini DAN dari origin URL game yang diterima.
  useEffect(() => {
    let allowed: string;
    try {
      allowed = new URL(src).origin;
    } catch {
      return;
    }

    const call = async (action: string, payload: unknown): Promise<Result> => {
      try {
        const res = await fetch("/api/sdk", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ gameId, action, payload }),
        });
        return { ok: res.ok, data: await res.json().catch(() => ({})) };
      } catch {
        return { ok: false, data: { error: "network" } };
      }
    };

    const onMessage = async (e: MessageEvent) => {
      const win = frame.current?.contentWindow;
      if (!win || e.source !== win || e.origin !== allowed) return;
      const m = e.data as { mufa?: number; id?: unknown; action?: unknown; payload?: unknown } | null;
      if (!m || m.mufa !== 1 || typeof m.id !== "string" || typeof m.action !== "string") return;

      let result: Result;
      if (m.action === "init") {
        const requested = (m.payload as { gameId?: string } | undefined)?.gameId;
        if (requested !== slug) {
          result = { ok: false, data: { error: "game_id_mismatch", expected: slug } };
        } else {
          const r = await call("profile", {});
          result = { ok: r.ok, data: { player: r.data } };
        }
      } else {
        result = await call(m.action, m.payload ?? {});
      }
      win.postMessage({ mufa: 1, id: m.id, ok: result.ok, data: result.data }, allowed);
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [src, gameId, slug]);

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
        ref={frame}
        src={src}
        title={title}
        allow="fullscreen; gamepad; autoplay"
        sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-popups"
        className="min-h-0 w-full flex-1 rounded-xl border border-border bg-black"
      />
    </div>
  );
}
