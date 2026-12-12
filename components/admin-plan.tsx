"use client";
import { useState } from "react";

export function AdminPlan({ userId, plan, until }: { userId: string; plan: string; until: string | null }) {
  const [p, setP] = useState(plan);
  const [days, setDays] = useState(30);
  const [msg, setMsg] = useState(until ? `s/d ${new Date(until).toLocaleDateString("id-ID")}` : "");
  async function save() {
    setMsg("menyimpan...");
    const r = await fetch("/api/admin/plan", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ userId, plan: p, days }) });
    const j = await r.json().catch(() => ({}));
    setMsg(r.ok ? (j.until ? `s/d ${new Date(j.until).toLocaleDateString("id-ID")}` : "tersimpan") : j.error ?? "gagal");
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <select value={p} onChange={(e) => setP(e.target.value)} className="input w-auto py-1.5">
        <option value="gratis">Gratis</option>
        <option value="hemat">Hemat</option>
        <option value="pro">Pro</option>
        <option value="ebook">Ebook &amp; Modul</option>
        <option value="tiktok">Konten TikTok</option>
      </select>
      {p !== "gratis" && (
        <input type="number" min={1} max={366} value={days} onChange={(e) => setDays(Number(e.target.value))} className="input w-20 py-1.5" title="Hari" />
      )}
      <button onClick={save} className="btn-ghost py-1.5">Simpan</button>
      <span className="text-xs text-mute">{msg}</span>
    </div>
  );
}
