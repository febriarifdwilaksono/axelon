"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

async function kirim(body: Record<string, unknown>) {
  const r = await fetch("/api/admin/studio", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  const j = r ? await r.json().catch(() => ({})) : {};
  return r?.ok ? null : (j.error ?? "gagal");
}

export function Aksi({ body, label, tanya, kecil }: { body: Record<string, unknown>; label: string; tanya?: string; kecil?: boolean }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  return (
    <span className="inline-flex items-center gap-1">
      <button
        type="button"
        className={`btn-ghost ${kecil ? "px-2 py-0.5 text-xs" : "py-1.5"}`}
        onClick={async () => {
          if (tanya && !confirm(tanya)) return;
          setMsg("...");
          const e = await kirim(body);
          setMsg(e ?? "");
          if (!e) router.refresh();
        }}
      >
        {label}
      </button>
      {msg && <span className="text-xs text-mute">{msg}</span>}
    </span>
  );
}

export function IsiAksi({ body, field, awal, label, placeholder, lebar = "w-24", step }: { body: Record<string, unknown>; field: string; awal?: string; label: string; placeholder?: string; lebar?: string; step?: string }) {
  const router = useRouter();
  const [v, setV] = useState(awal ?? "");
  const [msg, setMsg] = useState("");
  return (
    <span className="inline-flex items-center gap-1">
      <input value={v} onChange={(e) => setV(e.target.value)} placeholder={placeholder} type="number" step={step ?? "any"} className={`input ${lebar} px-2 py-0.5 text-xs`} />
      <button
        type="button"
        className="btn-ghost px-2 py-0.5 text-xs"
        onClick={async () => {
          setMsg("...");
          const e = await kirim({ ...body, [field]: v });
          setMsg(e ?? "");
          if (!e) router.refresh();
        }}
      >
        {label}
      </button>
      {msg && <span className="text-xs text-mute">{msg}</span>}
    </span>
  );
}

export function FormSetelan({ awal }: { awal: Record<string, string> }) {
  const router = useRouter();
  const [v, setV] = useState(awal);
  const [msg, setMsg] = useState("");
  const f = (k: string, label: string, hint: string) => (
    <label className="block text-xs">
      <span className="text-mute">{label}</span>
      <input value={v[k] ?? ""} onChange={(e) => setV({ ...v, [k]: e.target.value })} type="number" step="any" className="input mt-1 py-1.5" />
      <span className="text-[11px] text-mute">{hint}</span>
    </label>
  );
  return (
    <form
      className="card grid gap-3 p-4 sm:grid-cols-3"
      onSubmit={async (e) => {
        e.preventDefault();
        setMsg("...");
        const err = await kirim({ aksi: "setelan", ...v });
        setMsg(err ?? "tersimpan");
        if (!err) router.refresh();
      }}
    >
      {f("kursManual", "Kurs manual (Rp/USD)", "Kosongkan = otomatis dari pasar")}
      {f("cadangan", "Cadangan kurs & fee (%)", "Bawaan 4")}
      {f("minKoin", "Harga minimum (koin)", "Bawaan 100")}
      {f("marginDasar", "Margin dasar (%)", "Minimal 100 (untung ≥ 2x modal). Bawaan 100")}
      {f("marginTambah", "Margin tambahan (%)", "Tambahan untuk item murah. Bawaan 60")}
      {f("titik", "Titik tengah (Rp)", "Biaya di mana tambahan tinggal separuh. Bawaan 2000")}
      {f("suaraBlok", "Suara AI: koin per blok 1.000 karakter", "Harga tetap, bukan rumus margin. Bawaan 100")}
      <div className="flex items-center gap-2 sm:col-span-3">
        <button className="btn-primary py-1.5">Simpan rumus</button>
        <span className="text-xs text-mute">{msg}</span>
      </div>
    </form>
  );
}

export function FormPenyedia({ jenis }: { jenis: { kind: string; label: string }[] }) {
  const router = useRouter();
  const [v, setV] = useState({ kind: jenis[0]?.kind ?? "", nama: "", apiKey: "", usdPerKredit: "" });
  const [msg, setMsg] = useState("");
  return (
    <form
      className="card flex flex-wrap items-end gap-2 p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setMsg("...");
        const err = await kirim({ aksi: "penyedia_tambah", ...v });
        setMsg(err ?? "ditambahkan");
        if (!err) {
          setV({ ...v, apiKey: "", nama: "" });
          router.refresh();
        }
      }}
    >
      <label className="text-xs">
        <div className="text-mute">Jenis</div>
        <select value={v.kind} onChange={(e) => setV({ ...v, kind: e.target.value })} className="input mt-1 py-1.5">
          {jenis.map((j) => <option key={j.kind} value={j.kind}>{j.label}</option>)}
        </select>
      </label>
      <label className="text-xs">
        <div className="text-mute">Nama (bebas)</div>
        <input value={v.nama} onChange={(e) => setV({ ...v, nama: e.target.value })} className="input mt-1 w-40 py-1.5" placeholder="akun utama" />
      </label>
      <label className="text-xs">
        <div className="text-mute">Kunci API</div>
        <input value={v.apiKey} onChange={(e) => setV({ ...v, apiKey: e.target.value })} className="input mt-1 w-72 py-1.5" type="password" autoComplete="off" />
      </label>
      <label className="text-xs">
        <div className="text-mute">USD per kredit (opsional)</div>
        <input value={v.usdPerKredit} onChange={(e) => setV({ ...v, usdPerKredit: e.target.value })} className="input mt-1 w-28 py-1.5" type="number" step="any" placeholder="0.005" />
      </label>
      <button className="btn-primary py-1.5">Tambah</button>
      <span className="text-xs text-mute">{msg}</span>
    </form>
  );
}
