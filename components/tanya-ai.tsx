"use client";
import { useEffect, useRef, useState } from "react";

type Pesan = { role: "user" | "assistant"; content: string };
const SIMPAN = "axelon-tanya-v1";

const CONTOH = [
  "Buatkan 5 caption TikTok untuk produk saya, gaya santai",
  "Tulis deskripsi produk Shopee yang menjual, maksimal 300 kata",
  "Beri 10 ide konten minggu ini untuk jualan saya",
  "Balas ulasan pelanggan yang komplain pengiriman lambat dengan sopan",
];

export function TanyaAI({ enabled, per1k, min }: { enabled: boolean; per1k: number; min: number }) {
  const [pesan, setPesan] = useState<Pesan[]>([]);
  const [teks, setTeks] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");
  const bawah = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(SIMPAN) ?? "[]");
      if (Array.isArray(s)) setPesan(s.slice(-40));
    } catch {}
  }, []);
  useEffect(() => {
    try { localStorage.setItem(SIMPAN, JSON.stringify(pesan.slice(-40))); } catch {}
    bawah.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [pesan]);

  async function kirim(isi: string) {
    const q = isi.trim();
    if (q.length < 2 || busy) return;
    setErr("");
    const baru: Pesan[] = [...pesan, { role: "user", content: q }];
    setPesan(baru);
    setTeks("");
    setBusy(true);
    const res = await fetch("/api/tanya", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ pesan: baru }),
    }).catch(() => null);
    setBusy(false);
    const j = res ? await res.json().catch(() => ({})) : {};
    if (!res || !res.ok) {
      setErr(j.error ?? "Gagal menghubungi Asisten AI.");
      return;
    }
    setPesan([...baru, { role: "assistant", content: j.jawaban }]);
    setInfo(`Memakai ${Number(j.biaya).toLocaleString("id-ID")} koin. Sisa ${Number(j.sisa).toLocaleString("id-ID")} koin.`);
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="card min-h-[260px] space-y-3 p-4">
        {pesan.length === 0 && (
          <div className="space-y-2">
            <p className="text-sm text-mute">Contoh pertanyaan:</p>
            {CONTOH.map((c) => (
              <button key={c} type="button" disabled={!enabled} onClick={() => setTeks(c)} className="block w-full rounded-xl border border-line px-3 py-2 text-left text-sm hover:bg-white/5">
                {c}
              </button>
            ))}
          </div>
        )}
        {pesan.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <div className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${m.role === "user" ? "bg-brand/25" : "bg-white/5"}`}>
              {m.content}
              {m.role === "assistant" && (
                <button type="button" onClick={() => navigator.clipboard?.writeText(m.content)} className="mt-1 block text-[11px] text-mute hover:text-white">
                  Salin
                </button>
              )}
            </div>
          </div>
        ))}
        {busy && <p className="text-sm text-mute">Asisten sedang menulis…</p>}
        <div ref={bawah} />
      </div>
      <form
        onSubmit={(e) => { e.preventDefault(); kirim(teks); }}
        className="card space-y-3 p-4"
      >
        <textarea
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); kirim(teks); } }}
          rows={3}
          maxLength={8000}
          className="input"
          placeholder="Tulis pertanyaan atau perintah… (Enter kirim, Shift+Enter baris baru)"
          disabled={!enabled}
        />
        <div className="flex flex-wrap items-center gap-3">
          <button disabled={!enabled || busy || teks.trim().length < 2} className="btn-primary">{busy ? "Menunggu…" : "Kirim"}</button>
          {pesan.length > 0 && (
            <button type="button" onClick={() => { setPesan([]); setInfo(""); setErr(""); }} className="text-sm text-mute hover:text-white">
              Mulai obrolan baru
            </button>
          )}
          <span className="text-xs text-mute">Biaya {per1k} koin per 1.000 token (≈750 kata), minimal {min} koin per pertanyaan.</span>
        </div>
        {!enabled && <p className="text-sm text-amber-300">Asisten AI sedang disiapkan dan akan segera aktif.</p>}
        {info && <p className="text-xs text-mute">{info}</p>}
        {err && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{err}</p>}
      </form>
    </div>
  );
}
