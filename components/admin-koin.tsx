"use client";
import { useState } from "react";

export function AdminKoin({ userId, koin }: { userId: string; koin: number }) {
  const [bal, setBal] = useState(koin);
  const [amt, setAmt] = useState(50000);
  const [msg, setMsg] = useState("");
  async function go() {
    if (!confirm(`${amt > 0 ? "Tambah" : "Kurangi"} ${Math.abs(amt).toLocaleString("id-ID")} koin?`)) return;
    setMsg("...");
    const r = await fetch("/api/admin/koin", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ userId, amount: amt }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) { setBal(j.balance); setMsg("ok"); } else setMsg(j.error ?? "gagal");
  }
  return (
    <div className="flex items-center gap-2">
      <span className="w-20 text-right font-semibold">{bal.toLocaleString("id-ID")}</span>
      <input type="number" step={1000} value={amt} onChange={(e) => setAmt(Number(e.target.value))} className="input w-28 py-1.5" />
      <button onClick={go} className="btn-ghost py-1.5">Isi</button>
      <span className="text-xs text-mute">{msg}</span>
    </div>
  );
}
