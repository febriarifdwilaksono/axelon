"use client";
import { useState } from "react";

export function TranskripForm({ aktif, perMenit, maksMb, saldoAwal }: { aktif: boolean; perMenit: number; maksMb: number; saldoAwal: number }) {
  const [file, setFile] = useState<File | null>(null);
  const [bahasa, setBahasa] = useState("id");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [teks, setTeks] = useState("");
  const [info, setInfo] = useState("");
  const [saldo, setSaldo] = useState(saldoAwal);
  const [salin, setSalin] = useState(false);

  async function go(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setErr("");
    setTeks("");
    setInfo("");
    setBusy(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("bahasa", bahasa);
    const res = await fetch("/api/transkrip", { method: "POST", body: fd }).catch(() => null);
    setBusy(false);
    const j = res ? await res.json().catch(() => ({})) : {};
    if (!res || !res.ok) return setErr(j.error ?? "Gagal membuat transkrip.");
    setTeks(j.teks);
    setSaldo(j.saldo);
    setInfo(`${j.menit} menit audio, ${j.koin} koin.`);
  }

  function unduh() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([teks], { type: "text/plain;charset=utf-8" }));
    a.download = "transkrip.txt";
    a.click();
  }

  return (
    <div className="mt-6">
      <form onSubmit={go} className="card space-y-4 p-5">
        <div>
          <label className="label">File audio atau video (maks {maksMb} MB)</label>
          <input type="file" accept="audio/*,video/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="input" />
        </div>
        <div>
          <label className="label">Bahasa ucapan</label>
          <select value={bahasa} onChange={(e) => setBahasa(e.target.value)} className="input">
            <option value="id">Indonesia</option>
            <option value="en">Inggris</option>
            <option value="auto">Deteksi otomatis</option>
          </select>
        </div>
        <button disabled={!aktif || busy || !file} className="btn-primary">{busy ? "Sedang mentranskrip..." : "Buat Transkrip"}</button>
        <p className="text-xs text-mute">Biaya {perMenit} koin per menit audio (dibulatkan ke atas). Saldo kamu {saldo.toLocaleString("id-ID")} koin; perlu minimal {perMenit * 5} koin untuk mulai.</p>
        {!aktif && <p className="text-sm text-amber-300">Transkrip sedang disiapkan dan akan segera aktif.</p>}
        {err && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{err}</p>}
      </form>
      {teks && (
        <div className="card mt-6 p-5">
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="text-mute">{info}</span>
            <span className="flex gap-2">
              <button className="btn-ghost" onClick={() => { void navigator.clipboard.writeText(teks); setSalin(true); setTimeout(() => setSalin(false), 1500); }}>{salin ? "Tersalin" : "Salin"}</button>
              <button className="btn-ghost" onClick={unduh}>Unduh .txt</button>
            </span>
          </div>
          <p className="whitespace-pre-wrap text-sm">{teks}</p>
        </div>
      )}
    </div>
  );
}
