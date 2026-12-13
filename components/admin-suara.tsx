"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

/** Admin: tempel id suara hasil kloning (dari My Voices di aplikasi penyedia), atau tolak dengan alasan. */
export function ProsesKlon({ id }: { id: number }) {
  const router = useRouter();
  const [voice, setVoice] = useState("");
  const [alasan, setAlasan] = useState("");
  const [msg, setMsg] = useState("");
  async function kirim(body: Record<string, unknown>) {
    setMsg("…");
    const r = await fetch(`/api/admin/suara/${id}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (!r?.ok) return setMsg(j.error ?? "gagal");
    setMsg("");
    router.refresh();
  }
  return (
    <div className="space-y-1.5">
      <div className="flex gap-1.5">
        <input value={voice} onChange={(e) => setVoice(e.target.value)} placeholder="Tempel id suara (UUID) dari My Voices" className="input flex-1 px-2 py-1 font-mono text-xs" />
        <button type="button" disabled={voice.trim().length < 36} onClick={() => kirim({ aksi: "siap", voice_id: voice })} className="btn-primary px-3 py-1 text-xs">Selesai ✓</button>
      </div>
      <div className="flex gap-1.5">
        <input value={alasan} onChange={(e) => setAlasan(e.target.value)} placeholder="Alasan tolak (mis. ada musik / suara 2 orang)" className="input flex-1 px-2 py-1 text-xs" />
        <button type="button" onClick={() => confirm("Tolak dan kembalikan koin pelanggan?") && kirim({ aksi: "tolak", catatan: alasan })} className="btn-ghost px-3 py-1 text-xs">Tolak</button>
      </div>
      {msg && <div className="text-xs text-red-300">{msg}</div>}
    </div>
  );
}
