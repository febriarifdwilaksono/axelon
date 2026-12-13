"use client";
// Tombol "+ Rekrut" + jendela pilih proyek. Merekrut = menautkan agen yang sama ke proyek (tidak menyalin agen/skill).
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export type ProyekRekrut = { id: number; title: string; emoji: string; tim: string; agen: string[] };
type Agen = { slug: string; nama: string; direktur: boolean; tim: string };

export function RekrutAgen({ agen, proyek, terkunci = false, className = "", label = "+ Rekrut", bukaAwal = false }: { agen: Agen; proyek: ProyekRekrut[]; terkunci?: boolean; className?: string; label?: string; bukaAwal?: boolean }) {
  const router = useRouter();
  const [buka, setBuka] = useState(bukaAwal);
  const [q, setQ] = useState("");
  const [pilih, setPilih] = useState<number | null>(null);
  const [kirim, setKirim] = useState(false);
  const [toast, setToast] = useState<{ ok: boolean; teks: string } | null>(null);
  const [tertaut, setTertaut] = useState<Set<number>>(() => new Set(proyek.filter((p) => p.agen.includes(agen.slug)).map((p) => p.id)));

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    if (!buka) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setBuka(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [buka]);

  // Direktur hanya memimpin proyek platformnya sendiri (dan sudah otomatis ada di sana).
  const bisa = (p: ProyekRekrut) => !tertaut.has(p.id) && (!agen.direktur || p.tim === agen.tim);
  const cari = q.trim().toLowerCase();
  const daftar = proyek.filter((p) => !cari || p.title.toLowerCase().includes(cari));

  async function rekrut() {
    const p = proyek.find((x) => x.id === pilih);
    if (!p) return;
    setKirim(true);
    const f = new FormData();
    f.set("aksi", "tambah");
    f.set("agen", agen.slug);
    f.set("json", "1");
    const r = await fetch(`/api/proyek/${p.id}/agen`, { method: "POST", body: f }).then((x) => x.json()).catch(() => null);
    setKirim(false);
    if (r?.ok) {
      setTertaut((s) => new Set(s).add(p.id));
      setBuka(false);
      setPilih(null);
      setToast({ ok: true, teks: `${agen.nama} berhasil direkrut ke "${p.title}".` });
      router.refresh();
    } else setToast({ ok: false, teks: r?.pesan ?? "Gagal merekrut. Coba lagi." });
  }

  if (terkunci)
    return <Link href="/harga" className={className || "btn-ghost w-full py-1.5 text-xs"}>🔒 Buka paket platform</Link>;

  return (
    <>
      <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setBuka(true); }} className={className || "btn-primary w-full py-1.5 text-xs"}>{label}</button>
      {buka && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm" onClick={() => setBuka(false)} role="presentation">
          <div role="dialog" aria-modal="true" aria-labelledby={`rekrut-${agen.slug}`} onClick={(e) => e.stopPropagation()} className="card w-full max-w-md overflow-hidden text-left">
            <div className="flex items-start justify-between gap-3 p-5 pb-3">
              <div>
                <h2 id={`rekrut-${agen.slug}`} className="text-lg font-bold">Rekrut ke proyek</h2>
                <p className="text-xs text-mute">Pilih proyek untuk merekrut {agen.nama}. Agennya tetap satu, hanya ditautkan, jadi tidak ada agen dobel.</p>
              </div>
              <button type="button" onClick={() => setBuka(false)} aria-label="Tutup" className="text-mute hover:text-white">✕</button>
            </div>
            <div className="px-5">
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔍 Cari proyek" aria-label="Cari proyek" className="input py-2 text-sm" />
            </div>
            <div className="mt-3 max-h-72 space-y-1 overflow-y-auto px-5">
              {daftar.length === 0 && <div className="py-6 text-center text-xs text-mute">{proyek.length ? "Proyek tidak ditemukan." : "Belum ada proyek."}</div>}
              {daftar.map((p) => {
                const sudah = tertaut.has(p.id);
                const boleh = bisa(p);
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={!boleh}
                    onClick={() => setPilih(p.id)}
                    className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition ${pilih === p.id ? "border-brand bg-brand/15" : "border-transparent hover:bg-white/5"} disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-amber-400/10 text-base">📁</span>
                    <span className="min-w-0 flex-1 truncate font-semibold">{p.title}</span>
                    <span className="shrink-0 text-[11px] text-mute">{sudah ? <span className="text-lime">✓ sudah di tim</span> : !boleh ? "khusus timnya" : p.emoji}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-line/60 bg-white/[0.02] px-5 py-3">
              <Link href={`/app/proyek/baru?tim=${agen.tim}`} className="text-xs text-mute hover:text-white">+ Proyek baru</Link>
              <div className="flex gap-2">
                <button type="button" onClick={() => setBuka(false)} className="btn-ghost px-3 py-1.5 text-sm">Batal</button>
                <button type="button" onClick={rekrut} disabled={!pilih || kirim} className="btn-primary px-4 py-1.5 text-sm disabled:opacity-50">{kirim ? "Merekrut…" : "Rekrut"}</button>
              </div>
            </div>
          </div>
        </div>
      )}
      {toast && (
        <div role="status" className={`fixed bottom-24 right-5 z-[60] flex max-w-sm items-center gap-2 rounded-xl border px-4 py-3 text-sm shadow-xl ${toast.ok ? "border-lime/40 bg-[#0d2016] text-lime" : "border-red-400/40 bg-[#2a1114] text-red-200"}`}>
          <span>{toast.ok ? "✓" : "!"}</span>
          <span className="min-w-0 flex-1">{toast.teks}</span>
          <button type="button" onClick={() => setToast(null)} aria-label="Tutup notifikasi" className="opacity-70 hover:opacity-100">✕</button>
        </div>
      )}
    </>
  );
}
