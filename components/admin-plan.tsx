"use client";
import { useState } from "react";

type Platform = { id: string; name: string };

// Langganan per platform: satu akun bisa aktif di beberapa platform sekaligus.
export function AdminPlan({ userId, aktif: awal, platforms }: { userId: string; aktif: Record<string, string>; platforms: Platform[] }) {
  const [aktif, setAktif] = useState<Record<string, string>>(awal);
  const [days, setDays] = useState(30);
  const [msg, setMsg] = useState("");
  async function kirim(body: Record<string, unknown>) {
    setMsg("menyimpan...");
    const r = await fetch("/api/admin/plan", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ userId, days, ...body }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) { setAktif(j.aktif ?? {}); setMsg("tersimpan"); } else setMsg(j.error ?? "gagal");
  }
  const tgl = (s: string) => new Date(s).toLocaleDateString("id-ID");
  return (
    <div className="space-y-1.5">
      {platforms.map((p) => (
        <div key={p.id} className="flex flex-wrap items-center gap-2 text-sm">
          <span className={`w-32 truncate ${aktif[p.id] ? "text-lime" : "text-mute"}`}>{aktif[p.id] ? "✓" : "○"} {p.name}</span>
          <span className="w-24 text-xs text-mute">{aktif[p.id] ? `s/d ${tgl(aktif[p.id])}` : "tidak aktif"}</span>
          <button onClick={() => kirim({ plan: p.id })} className="btn-ghost px-2 py-1 text-xs">{aktif[p.id] ? "Perpanjang" : "Aktifkan"}</button>
          {aktif[p.id] && <button onClick={() => kirim({ plan: p.id, cabut: true })} className="btn-ghost px-2 py-1 text-xs">Cabut</button>}
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <input type="number" min={1} max={732} value={days} onChange={(e) => setDays(Number(e.target.value))} className="input w-20 py-1" title="Hari dari sekarang" />
        <span className="text-xs text-mute">hari</span>
        <button onClick={() => kirim({ semua: true })} className="btn-ghost px-2 py-1 text-xs">Aktifkan semua</button>
        <button onClick={() => kirim({ plan: "gratis" })} className="btn-ghost px-2 py-1 text-xs">Cabut semua</button>
        <span className="text-xs text-mute">{msg}</span>
      </div>
    </div>
  );
}
