"use client";
import { useState } from "react";

type Langganan = { plan: string; until: string };

// Admin bisa memberi beberapa platform sekaligus (centang 1, 2, atau semua). Tidak dicentang = dicabut.
export function AdminPlan({ userId, langganan, pilihan }: { userId: string; langganan: Langganan[]; pilihan: { id: string; name: string }[] }) {
  const [aktif, setAktif] = useState<Langganan[]>(langganan);
  const [pilih, setPilih] = useState<string[]>(langganan.map((l) => l.plan));
  const [days, setDays] = useState(30);
  const [msg, setMsg] = useState("");
  const tgl = (d: string) => new Date(d).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta" });
  function ubah(id: string, on: boolean) {
    setPilih((x) => (on ? [...x, id] : x.filter((v) => v !== id)));
  }
  async function save() {
    setMsg("menyimpan...");
    const r = await fetch("/api/admin/plan", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ userId, plans: pilih, days }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) { setAktif(j.langganan ?? []); setMsg("tersimpan"); } else setMsg(j.error ?? "gagal");
  }
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        {pilihan.map((p) => (
          <label key={p.id} className="flex items-center gap-1.5">
            <input type="checkbox" checked={pilih.includes(p.id)} onChange={(e) => ubah(p.id, e.target.checked)} />
            {p.name}
          </label>
        ))}
        <button type="button" onClick={() => setPilih(pilih.length === pilihan.length ? [] : pilihan.map((p) => p.id))} className="text-xs text-violet-300 hover:text-white">
          {pilih.length === pilihan.length ? "Kosongkan" : "Pilih semua"}
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {pilih.length > 0 && (
          <label className="flex items-center gap-1 text-xs text-mute">
            <input type="number" min={1} max={366} value={days} onChange={(e) => setDays(Number(e.target.value))} className="input w-20 py-1.5" /> hari
          </label>
        )}
        <button onClick={save} className="btn-ghost py-1.5">{pilih.length ? "Simpan" : "Simpan (cabut semua)"}</button>
        <span className="text-xs text-mute">{msg}</span>
      </div>
      <div className="text-xs text-mute">
        {aktif.length ? aktif.map((l) => `${pilihan.find((p) => p.id === l.plan)?.name ?? l.plan} s/d ${tgl(l.until)}`).join(" · ") : "Gratis"}
      </div>
    </div>
  );
}
