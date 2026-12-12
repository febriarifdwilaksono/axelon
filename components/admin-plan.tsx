"use client";
import { useState } from "react";

type Platform = { id: string; name: string };
type Log = { plan: string; plan_until: string | null; changed_by: string; created_at: string };
type Bayar = { order_id: string; kind: string; item: string; amount: number; status: string; created_at: string; paid_at: string | null };

const tgl = (s: string) => new Date(s).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short", year: "numeric" });
const isoWIB = (s: string) => new Date(new Date(s).getTime() + 7 * 3600_000).toISOString().slice(0, 10);
const sisaHari = (s: string) => Math.ceil((new Date(s).getTime() - Date.now()) / 86400_000);

// Langganan per platform. Normalnya terisi otomatis dari pembayaran; panel ini untuk memperbaiki kalau ada kesalahan.
export function AdminPlan({ userId, aktif: awal, platforms }: { userId: string; aktif: Record<string, string>; platforms: Platform[] }) {
  const [aktif, setAktif] = useState<Record<string, string>>(awal);
  const [buka, setBuka] = useState(false);
  const [msg, setMsg] = useState("");
  const [riwayat, setRiwayat] = useState<{ log: Log[]; bayar: Bayar[] } | null>(null);
  const [tanggal, setTanggal] = useState<Record<string, string>>({});

  async function kirim(body: Record<string, unknown>, konfirmasi?: string) {
    if (konfirmasi && !confirm(konfirmasi)) return;
    setMsg("Menyimpan...");
    const r = await fetch("/api/admin/plan", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ userId, ...body }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) { setAktif(j.aktif ?? {}); setMsg("✓ Tersimpan"); if (riwayat) muatRiwayat(); } else setMsg(`✗ ${j.error ?? "Gagal"}`);
  }
  async function muatRiwayat() {
    const r = await fetch(`/api/admin/plan?userId=${encodeURIComponent(userId)}`);
    if (r.ok) setRiwayat(await r.json());
  }

  const daftar = platforms.filter((p) => aktif[p.id]);
  return (
    <div className="min-w-[260px]">
      <div className="flex flex-wrap items-center gap-1.5">
        {daftar.length === 0 && <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-mute">Gratis</span>}
        {daftar.map((p) => (
          <span key={p.id} className={`rounded-full px-2.5 py-1 text-xs ${sisaHari(aktif[p.id]) <= 7 ? "bg-amber-500/15 text-amber-300" : "bg-lime/10 text-lime"}`} title={`Habis ${tgl(aktif[p.id])}`}>
            {p.name} · s/d {tgl(aktif[p.id])}
          </span>
        ))}
        <button onClick={() => setBuka(!buka)} className="ml-1 text-xs text-violet-300 hover:text-white">{buka ? "Tutup" : "Atur"}</button>
      </div>

      {buka && (
        <div className="mt-2 space-y-3 rounded-xl border border-line bg-white/[0.03] p-3">
          <p className="text-xs text-mute">Paket terisi otomatis setelah bayar. Pakai panel ini hanya untuk memperbaiki kesalahan.</p>
          {platforms.map((p) => {
            const until = aktif[p.id];
            return (
              <div key={p.id} className="rounded-lg border border-line p-2.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{p.name}</span>
                  <span className={`text-xs ${until ? "text-lime" : "text-mute"}`}>{until ? `Aktif s/d ${tgl(until)} (${sisaHari(until)} hari)` : "Tidak aktif"}</span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {[30, 90, 365].map((d) => (
                    <button key={d} onClick={() => kirim({ plan: p.id, days: d })} className="btn-ghost px-2 py-1 text-xs" title={`${d} hari dari hari ini`}>{until ? "Jadi" : "+"} {d} hari</button>
                  ))}
                  <input type="date" value={tanggal[p.id] ?? (until ? isoWIB(until) : "")} onChange={(e) => setTanggal({ ...tanggal, [p.id]: e.target.value })} className="input w-auto py-1 text-xs" />
                  <button disabled={!tanggal[p.id]} onClick={() => kirim({ plan: p.id, sampai: tanggal[p.id] })} className="btn-ghost px-2 py-1 text-xs disabled:opacity-40">Set tanggal</button>
                  {until && <button onClick={() => kirim({ plan: p.id, cabut: true }, `Cabut ${p.name} dari pengguna ini?`)} className="px-2 py-1 text-xs text-red-300 hover:text-red-200">Cabut</button>}
                </div>
              </div>
            );
          })}
          <div className="flex flex-wrap items-center gap-2 border-t border-line pt-2">
            <button onClick={() => kirim({ semua: true, days: 365 }, "Aktifkan SEMUA platform 365 hari dari hari ini?")} className="btn-ghost px-2 py-1 text-xs">Semua platform 365 hari</button>
            <button onClick={() => kirim({ plan: "gratis" }, "Cabut SEMUA platform (jadi Gratis)?")} className="px-2 py-1 text-xs text-red-300 hover:text-red-200">Cabut semua</button>
            <button onClick={muatRiwayat} className="ml-auto text-xs text-violet-300 hover:text-white">Lihat riwayat</button>
          </div>
          {msg && <div className="text-xs">{msg}</div>}
          {riwayat && (
            <div className="space-y-2 border-t border-line pt-2 text-xs">
              <div className="font-semibold">Pembayaran</div>
              {riwayat.bayar.length === 0 ? <div className="text-mute">Belum ada.</div> : riwayat.bayar.map((b) => (
                <div key={b.order_id} className="flex justify-between gap-2 text-mute">
                  <span>{tgl(b.created_at)} · {b.item} · Rp{Number(b.amount).toLocaleString("id-ID")}</span>
                  <span className={b.status === "paid" ? "text-lime" : ""}>{b.status}</span>
                </div>
              ))}
              <div className="font-semibold">Perubahan paket</div>
              {riwayat.log.length === 0 ? <div className="text-mute">Belum ada.</div> : riwayat.log.map((l, i) => (
                <div key={i} className="flex justify-between gap-2 text-mute">
                  <span>{tgl(l.created_at)} · {l.plan}{l.plan_until ? ` s/d ${tgl(l.plan_until)}` : ""}</span>
                  <span className="truncate">{l.changed_by.startsWith("ipaymu:") ? "pembayaran" : "admin"}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
