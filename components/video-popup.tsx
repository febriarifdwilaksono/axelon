"use client";
import { useEffect, useState } from "react";

// Tombol yang membuka video YouTube di pop up (tanpa pindah halaman).
export function VideoPopupButton({ ytId, label = "▶ Tonton cara pakai", className = "" }: { ytId: string; label?: string; className?: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>{label}</button>
      {open && (
        <div role="dialog" aria-modal="true" aria-label="Video cara pakai" onClick={() => setOpen(false)}
          className="fixed inset-0 z-[100] grid place-items-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setOpen(false)} aria-label="Tutup"
              className="absolute -top-11 right-0 grid h-9 w-9 place-items-center rounded-full bg-white/10 text-xl text-white hover:bg-white/20">×</button>
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-2xl">
              <iframe src={`https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1`}
                title="Cara pakai" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen
                className="absolute inset-0 h-full w-full" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
