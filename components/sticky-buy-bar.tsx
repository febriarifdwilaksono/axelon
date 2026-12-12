"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

// Bar beli yang muncul di bawah layar HP setelah halaman di-scroll.
export function StickyBuyBar({ label, harga, href }: { label: string; harga: string; href: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 500);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <div className={`fixed inset-x-0 bottom-0 z-50 border-t border-line bg-ink/95 px-4 py-3 backdrop-blur transition-transform duration-300 md:hidden ${show ? "translate-y-0" : "translate-y-full"}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-xs text-mute">{label}</div>
          <div className="font-bold">{harga}</div>
        </div>
        <Link href={href} className="btn-primary shrink-0 px-5 py-2.5">Mulai →</Link>
      </div>
    </div>
  );
}
