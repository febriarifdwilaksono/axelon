"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

type Kabar = { tgl: string; judul: string; isi: string; href?: string };

/** Tombol melayang: kabar terbaru (lonceng) + bantuan (lapor error, usul fitur, WhatsApp). */
export function Bantuan({ wa, kabar, email }: { wa?: string; kabar: Kabar[]; email: string }) {
  const [buka, setBuka] = useState<"" | "kabar" | "bantuan">("");
  const [baru, setBaru] = useState(false);
  const terbaru = kabar[0]?.tgl + kabar[0]?.judul;
  useEffect(() => {
    try { setBaru(localStorage.getItem("axelon-kabar") !== terbaru); } catch { /* abaikan */ }
  }, [terbaru]);
  useEffect(() => {
    const tutup = (e: KeyboardEvent) => e.key === "Escape" && setBuka("");
    window.addEventListener("keydown", tutup);
    return () => window.removeEventListener("keydown", tutup);
  }, []);
  const waUrl = (teks: string) => (wa ? `https://wa.me/${wa}?text=${encodeURIComponent(teks)}` : `mailto:cs@axelon.online?subject=${encodeURIComponent(teks)}`);
  const hal = typeof window !== "undefined" ? window.location.pathname : "";
  const AKSI = [
    { ikon: "🐞", label: "Lapor error", teks: `Halo admin Axelon, saya mau lapor error di halaman ${hal} (akun ${email}): ` },
    { ikon: "💡", label: "Usul fitur", teks: `Halo admin Axelon, saya punya usul fitur: ` },
    { ikon: "💬", label: wa ? "Chat WhatsApp" : "Kirim email", teks: `Halo admin Axelon, saya mau tanya: ` },
  ];
  return (
    <div className="fixed bottom-4 right-4 z-30 flex flex-col items-end gap-2">
      {buka === "kabar" && (
        <div className="card w-80 max-w-[calc(100vw-2rem)] bg-panel p-4 shadow-2xl">
          <div className="font-bold">🔔 Kabar terbaru</div>
          <ul className="mt-3 max-h-80 space-y-3 overflow-y-auto">
            {kabar.map((k) => (
              <li key={k.tgl + k.judul} className="text-sm">
                <div className="text-[10px] text-mute">{new Date(k.tgl).toLocaleDateString("id-ID", { dateStyle: "medium" })}</div>
                <div className="font-semibold">{k.judul}</div>
                <div className="text-xs text-mute">{k.isi}</div>
                {k.href && <Link href={k.href} onClick={() => setBuka("")} className="text-xs text-violet-300 hover:text-white">Coba sekarang →</Link>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {buka === "bantuan" && (
        <div className="card w-64 bg-panel p-3 shadow-2xl">
          <div className="px-1 font-bold">Butuh bantuan?</div>
          <div className="mt-2 space-y-1">
            {AKSI.map((a) => (
              <a key={a.label} href={waUrl(a.teks)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-xl px-2 py-2 text-sm hover:bg-white/5">
                <span>{a.ikon}</span>{a.label}
              </a>
            ))}
            <Link href="/faq" className="flex items-center gap-2 rounded-xl px-2 py-2 text-sm hover:bg-white/5"><span>📖</span>Pertanyaan umum</Link>
          </div>
        </div>
      )}
      <div className="flex gap-2">
        <button
          onClick={() => { setBuka((b) => (b === "kabar" ? "" : "kabar")); setBaru(false); try { localStorage.setItem("axelon-kabar", terbaru); } catch { /* abaikan */ } }}
          aria-label="Kabar terbaru" aria-expanded={buka === "kabar"}
          className="relative grid h-11 w-11 place-items-center rounded-full border border-line bg-panel text-lg shadow-lg hover:border-brand"
        >
          🔔{baru && <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-lime" />}
        </button>
        <button onClick={() => setBuka((b) => (b === "bantuan" ? "" : "bantuan"))} aria-expanded={buka === "bantuan"} className="rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-brand/85">
          ❓ Bantuan
        </button>
      </div>
    </div>
  );
}
