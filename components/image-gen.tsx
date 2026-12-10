"use client";
import { useState } from "react";

const SIZES = [
  ["1:1", "Kotak 1:1"],
  ["3:4", "Potret 3:4"],
  ["9:16", "Story 9:16"],
  ["16:9", "Lebar 16:9"],
] as const;

export function ImageGen({ enabled, ratios }: { enabled: boolean; ratios: boolean }) {
  const [prompt, setPrompt] = useState("");
  const [size, setSize] = useState("1:1");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [urls, setUrls] = useState<string[]>([]);

  async function go(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const res = await fetch("/api/image", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ prompt, ratio: size }),
    }).catch(() => null);
    setBusy(false);
    const j = res ? await res.json().catch(() => ({})) : {};
    if (!res || !res.ok) return setErr(j.error ?? "Gagal membuat gambar.");
    setUrls((u) => [j.url, ...u]);
  }

  return (
    <div className="mt-6">
      <form onSubmit={go} className="card space-y-4 p-5">
        <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={3} className="input" placeholder="Contoh: foto produk botol sambal di meja kayu, cahaya pagi, latar daun pisang" />
        {ratios && <div className="flex flex-wrap gap-2">
          {SIZES.map(([v, l]) => (
            <button type="button" key={v} onClick={() => setSize(v)} className={`rounded-full border px-3 py-1 text-sm ${size === v ? "border-brand bg-brand/20" : "border-line"}`}>
              {l}
            </button>
          ))}
        </div>}
        <button disabled={!enabled || busy || prompt.trim().length < 3} className="btn-primary">
          {busy ? "Sedang membuat..." : "Buat Gambar"}
        </button>
        {!enabled && <p className="text-sm text-amber-300">Gambar AI sedang disiapkan dan akan segera aktif.</p>}
        {err && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{err}</p>}
      </form>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {urls.map((u) => (
          <a key={u} href={u} download="axelon-ai.jpg" target="_blank" rel="noopener" className="card overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={u} alt="Hasil gambar AI" className="w-full" />
            <div className="p-3 text-xs text-mute">Klik untuk buka & unduh</div>
          </a>
        ))}
      </div>
    </div>
  );
}
