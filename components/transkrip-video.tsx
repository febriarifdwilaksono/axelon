"use client";
import { useState } from "react";

const BAHASA = [
  ["id", "Indonesia"],
  ["en", "Inggris"],
  ["jv", "Jawa"],
  ["su", "Sunda"],
  ["ms", "Melayu"],
  ["auto", "Deteksi otomatis"],
] as const;

type Hasil = { teks: string; srt: string; detik: number; biaya: number; sisa: number; nama: string };

function unduh(isi: string, nama: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([isi], { type: "text/plain;charset=utf-8" }));
  a.download = nama;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

export function TranskripVideo({ enabled, perMenit, maksMenit, maksMb }: { enabled: boolean; perMenit: number; maksMenit: number; maksMb: number }) {
  const [file, setFile] = useState<File | null>(null);
  const [bahasa, setBahasa] = useState("id");
  const [durasi, setDurasi] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [hasil, setHasil] = useState<Hasil | null>(null);

  function pilih(f: File | null) {
    setErr("");
    setDurasi(null);
    setFile(f);
    if (!f) return;
    if (f.size > maksMb * 1024 * 1024) setErr(`File maksimal ${maksMb} MB.`);
    // perkiraan durasi untuk menampilkan harga (server tetap menghitung ulang)
    const el = document.createElement(f.type.startsWith("audio") ? "audio" : "video");
    el.preload = "metadata";
    el.onloadedmetadata = () => { if (Number.isFinite(el.duration)) setDurasi(el.duration); URL.revokeObjectURL(el.src); };
    el.src = URL.createObjectURL(f);
  }

  async function mulai(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setErr("");
    setBusy(true);
    const res = await fetch(`/api/transkrip?bahasa=${bahasa}`, {
      method: "POST",
      headers: { "content-type": "application/octet-stream" },
      body: file,
    }).catch(() => null);
    setBusy(false);
    const j = res ? await res.json().catch(() => ({})) : {};
    if (!res || !res.ok) return setErr(j.error ?? "Gagal mengunggah file. Periksa koneksi lalu coba lagi.");
    setHasil({ ...j, nama: file.name.replace(/\.[^.]+$/, "") || "transkrip" });
  }

  const menit = durasi ? Math.max(1, Math.ceil(durasi / 60)) : null;
  return (
    <div className="mt-6 space-y-6">
      <form onSubmit={mulai} className="card space-y-4 p-5">
        <input type="file" accept="video/*,audio/*" disabled={!enabled || busy} onChange={(e) => pilih(e.target.files?.[0] ?? null)} className="block w-full text-sm" />
        <div className="flex flex-wrap gap-2">
          {BAHASA.map(([v, l]) => (
            <button type="button" key={v} onClick={() => setBahasa(v)} className={`rounded-full border px-3 py-1 text-sm ${bahasa === v ? "border-brand bg-brand/20" : "border-line"}`}>
              {l}
            </button>
          ))}
        </div>
        <p className="text-xs text-mute">
          Biaya {perMenit} koin per menit (dibulatkan ke atas). Maksimal {maksMenit} menit, {maksMb} MB per file.
          {menit && <> Perkiraan file ini: <b className="text-white">{menit} menit ≈ {(menit * perMenit).toLocaleString("id-ID")} koin</b>.</>}
        </p>
        <button disabled={!enabled || busy || !file} className="btn-primary">{busy ? "Mengunggah & mentranskrip… (bisa beberapa menit)" : "Mulai Transkrip"}</button>
        {!enabled && <p className="text-sm text-amber-300">Transkrip sedang disiapkan dan akan segera aktif.</p>}
        {err && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{err}</p>}
      </form>
      {hasil && (
        <div className="card space-y-3 p-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-mute">
            <span>Durasi {Math.floor(hasil.detik / 60)}:{String(hasil.detik % 60).padStart(2, "0")}</span>
            <span>· Memakai {hasil.biaya.toLocaleString("id-ID")} koin · Sisa {Number(hasil.sisa).toLocaleString("id-ID")}</span>
          </div>
          <textarea readOnly value={hasil.teks} rows={12} className="input" />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => navigator.clipboard?.writeText(hasil.teks)} className="rounded-lg border border-line px-3 py-1.5 text-sm hover:bg-white/5">Salin teks</button>
            <button type="button" onClick={() => unduh(hasil.teks, `${hasil.nama}.txt`)} className="rounded-lg border border-line px-3 py-1.5 text-sm hover:bg-white/5">Unduh .txt</button>
            {hasil.srt && <button type="button" onClick={() => unduh(hasil.srt, `${hasil.nama}.srt`)} className="rounded-lg border border-line px-3 py-1.5 text-sm hover:bg-white/5">Unduh subtitle .srt</button>}
          </div>
        </div>
      )}
    </div>
  );
}
