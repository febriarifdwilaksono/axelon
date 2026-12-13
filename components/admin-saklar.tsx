"use client";
import { useState } from "react";

export function AdminSaklar({ kunci, nama, ket, nyala, siap }: { kunci: string; nama: string; ket: string; nyala: boolean; siap: boolean }) {
  const [on, setOn] = useState(nyala);
  const [msg, setMsg] = useState("");
  async function ubah() {
    const baru = !on;
    if (!confirm(`${baru ? "Nyalakan" : "Matikan"} ${nama}?`)) return;
    setMsg("...");
    const r = await fetch("/api/admin/saklar", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kunci, nyala: baru }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) { setOn(baru); setMsg(""); } else setMsg(j.error ?? "gagal");
  }
  const status = !on ? "Mati" : siap ? "Nyala, dipakai pelanggan" : "Nyala, tapi kunci/endpoint belum diisi di .env";
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-line p-4">
      <div>
        <div className="font-medium">{nama}</div>
        <div className="text-sm text-mute">{ket}</div>
        <div className={`mt-1 text-xs ${on && siap ? "text-green-600" : "text-mute"}`}>{status}{msg && ` · ${msg}`}</div>
      </div>
      <button
        onClick={ubah}
        role="switch"
        aria-checked={on}
        aria-label={`${nama} ${on ? "nyala" : "mati"}`}
        className={`relative h-7 w-12 shrink-0 rounded-full transition ${on ? "bg-green-600" : "bg-gray-400"}`}
      >
        <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
      </button>
    </div>
  );
}
