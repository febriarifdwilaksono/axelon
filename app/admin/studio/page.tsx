import Link from "next/link";
import { redirect } from "next/navigation";
import { pool } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { MODELS, bawaan } from "@/lib/studio/katalog";
import { biayaRp, marginUntuk } from "@/lib/studio/harga";
import { hargaDari } from "@/lib/studio/hitung";
import { JENIS_PENYEDIA } from "@/lib/studio/penyedia";
import { deepinfraAktif, ringkasDeepinfra } from "@/lib/deepinfra";
import { saldoPenyedia, setelanHarga, sinkronPenyedia, tabelHarga } from "@/lib/studio/server";
import { Aksi, FormPenyedia, FormSetelan, IsiAksi } from "@/components/admin-studio";

export const metadata = { title: "Admin Studio AI" };
export const dynamic = "force-dynamic";

const rp = (n: number) => `Rp${Math.round(n).toLocaleString("id-ID")}`;
const usd = (n: number) => `$${n.toFixed(n < 0.1 ? 4 : 3)}`;

export default async function AdminStudio() {
  const me = await requireUser();
  if (me.role !== "admin") redirect("/app");
  await sinkronPenyedia();
  const [s, t, prov, offers, keu] = await Promise.all([
    setelanHarga(),
    tabelHarga(),
    pool.query<{ id: number; kind: string; name: string; api_key_enc: string; usd_per_credit: string; enabled: boolean; fail_count: number; cooldown_until: Date | null; last_error: string | null }>(`select * from ai_provider order by id`),
    pool.query<{ id: number; provider_id: number; model_key: string; variant: string; cost_usd: string; cost_src: string; enabled: boolean }>(`select * from ai_offer order by model_key, variant, cost_usd`),
    pool.query<{ model_key: string; selesai: number; gagal: number; pendapatan: number; biaya_usd: string | null }>(
      `select model_key, count(*) filter (where status='selesai')::int selesai, count(*) filter (where status='gagal')::int gagal,
         coalesce(sum(price_koin) filter (where status='selesai'),0)::int pendapatan, sum(cost_usd) biaya_usd
       from studio_job where created_at > now() - interval '30 days' group by model_key order by 4 desc`,
    ),
  ]);
  const saldo = await Promise.all(prov.rows.map((p) => saldoPenyedia(p as never)));
  const di = deepinfraAktif();
  const diBaris = await ringkasDeepinfra().catch((e) => (console.error("ringkas deepinfra", (e as Error).message), []));
  const nama = Object.fromEntries(prov.rows.map((p) => [p.id, p.name]));
  const tot = keu.rows.reduce((a, r) => ({ pend: a.pend + r.pendapatan, biaya: a.biaya + Number(r.biaya_usd ?? 0) * s.kurs }), { pend: 0, biaya: 0 });
  const pct = (x: number) => `${Math.round(x * 100)}`;

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10">
      <div>
        <Link href="/admin" className="text-sm text-mute">← Admin</Link>
        <h1 className="mt-2 text-2xl font-bold">Studio AI: penyedia, harga, untung</h1>
        <p className="text-sm text-mute">
          Kurs dipakai {rp(s.kurs)}/USD{s.infoKurs.manual ? " (manual)" : ""}{s.infoKurs.pasar ? ` · pasar ${rp(s.infoKurs.pasar)}` : ""}{s.infoKurs.waktu ? ` · dicek ${new Date(s.infoKurs.waktu).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}` : ""}{" "}
          <Aksi body={{ aksi: "kurs" }} label="Cek kurs" kecil />
        </p>
      </div>

      <section>
        <h2 className="text-lg font-bold">Untung 30 hari</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div className="card p-4"><div className="text-xs text-mute">Pendapatan (koin terpakai)</div><div className="text-xl font-bold">{rp(tot.pend)}</div></div>
          <div className="card p-4"><div className="text-xs text-mute">Biaya ke penyedia</div><div className="text-xl font-bold">{rp(tot.biaya)}</div></div>
          <div className="card p-4"><div className="text-xs text-mute">Laba kotor</div><div className="text-xl font-bold text-lime">{rp(tot.pend - tot.biaya)}{tot.pend ? ` (${pct((tot.pend - tot.biaya) / tot.pend)}%)` : ""}</div></div>
        </div>
        <table className="mt-3 w-full text-sm">
          <thead className="text-left text-mute"><tr><th className="p-2">Model</th><th className="p-2">Sukses</th><th className="p-2">Gagal</th><th className="p-2">Pendapatan</th><th className="p-2">Biaya</th><th className="p-2">Laba</th></tr></thead>
          <tbody>
            {keu.rows.map((r) => {
              const b = Number(r.biaya_usd ?? 0) * s.kurs;
              return (
                <tr key={r.model_key} className="border-t border-line">
                  <td className="p-2">{MODELS.find((m) => m.key === r.model_key)?.nama ?? r.model_key}</td>
                  <td className="p-2">{r.selesai}</td><td className="p-2">{r.gagal}</td>
                  <td className="p-2">{rp(r.pendapatan)}</td><td className="p-2">{rp(b)}</td>
                  <td className="p-2">{rp(r.pendapatan - b)}</td>
                </tr>
              );
            })}
            {!keu.rows.length && <tr><td className="p-2 text-mute" colSpan={6}>Belum ada pemakaian.</td></tr>}
          </tbody>
        </table>
      </section>

      <section>
        <h2 className="text-lg font-bold">Penyedia (agregator)</h2>
        <p className="text-sm text-mute">Router otomatis memakai penyedia termurah yang aktif. 3x gagal beruntun → istirahat 10 menit, saldo habis → 30 menit, lalu pindah ke penyedia lain.</p>
        <table className="mt-3 w-full text-sm">
          <thead className="text-left text-mute"><tr><th className="p-2">Nama</th><th className="p-2">Jenis</th><th className="p-2">Saldo</th><th className="p-2">Status</th><th className="p-2"></th></tr></thead>
          <tbody>
            {prov.rows.map((p, i) => (
              <tr key={p.id} className="border-t border-line">
                <td className="p-2 font-medium">{p.name}</td>
                <td className="p-2 text-mute">{p.kind} · ${Number(p.usd_per_credit)}/kredit</td>
                <td className="p-2">{saldo[i] ? `${saldo[i]!.kredit.toLocaleString("id-ID")} kredit ≈ ${usd(saldo[i]!.usd)} (${rp(saldo[i]!.usd * s.kurs)})` : <span className="text-mute">tidak terbaca</span>}</td>
                <td className="p-2 text-xs">
                  {!p.enabled ? "nonaktif" : p.cooldown_until && new Date(p.cooldown_until) > new Date() ? <span className="text-amber-300">istirahat s/d {new Date(p.cooldown_until).toLocaleTimeString("id-ID", { timeZone: "Asia/Jakarta" })}</span> : <span className="text-lime">aktif</span>}
                  {p.last_error && <div className="max-w-xs truncate text-mute" title={p.last_error}>terakhir: {p.last_error}</div>}
                </td>
                <td className="space-x-1 p-2 text-right">
                  <Aksi body={{ aksi: "penyedia_aktif", id: p.id, aktif: !p.enabled }} label={p.enabled ? "Matikan" : "Aktifkan"} kecil />
                  <Aksi body={{ aksi: "penyedia_hapus", id: p.id }} label="Hapus" tanya={`Hapus penyedia ${p.name}?`} kecil />
                </td>
              </tr>
            ))}
            <tr className="border-t border-line">
              <td className="p-2 font-medium">DeepInfra (dari .env)</td>
              <td className="p-2 text-mute">deepinfra · cadangan gambar, chat agen, transkrip</td>
              <td className="p-2"><a href="https://deepinfra.com/dash/billing" target="_blank" rel="noreferrer" className="text-mute underline">cek di dashboard DeepInfra</a></td>
              <td className="p-2 text-xs">{di ? <span className="text-lime">aktif</span> : <span className="text-amber-300">belum ada kunci (isi DEEPINFRA_API_KEY di deploy/.env)</span>}</td>
              <td className="p-2 text-right text-xs text-mute">diatur lewat .env</td>
            </tr>
          </tbody>
        </table>
        <p className="mt-1 text-xs text-mute">DeepInfra dipakai langsung (bukan lewat router Studio): cadangan gambar saat Cloudflare gagal/jatah habis, chat agen, dan transkrip. kie.ai tidak dipakai sebagai cadangan gambar.</p>
        {diBaris.length > 0 && (
          <div className="mt-3 overflow-x-auto">
            <div className="text-sm font-medium">Pemakaian DeepInfra 30 hari</div>
            <table className="mt-1 w-full text-sm">
              <thead className="text-left text-mute"><tr><th className="p-2">Fungsi</th><th className="p-2">Model</th><th className="p-2">Jumlah</th><th className="p-2">Pendapatan</th><th className="p-2">Modal (perkiraan)</th><th className="p-2">Laba</th></tr></thead>
              <tbody>
                {diBaris.map((b) => (
                  <tr key={b.fungsi} className="border-t border-line align-top">
                    <td className="p-2">{b.fungsi}</td>
                    <td className="p-2 text-xs text-mute">{b.model}</td>
                    <td className="p-2">{b.jumlah}</td>
                    <td className="p-2">{b.pendapatan == null ? <span className="text-mute">–</span> : rp(b.pendapatan)}</td>
                    <td className="p-2">{rp(b.modalRp)}<div className="text-xs text-mute">{b.catatan}</div></td>
                    <td className="p-2">{b.pendapatan == null ? <span className="text-mute">–</span> : rp(b.pendapatan - b.modalRp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="mt-3"><FormPenyedia jenis={JENIS_PENYEDIA} /></div>
      </section>

      <section>
        <h2 className="text-lg font-bold">Rumus harga</h2>
        <p className="text-sm text-mute">
          biaya = biaya acuan × satuan × kurs × (1 + cadangan) · margin = dasar + tambahan × titik / (biaya + titik) · harga = bulat cantik(maks(minimum, biaya × (1 + margin))).
          Biaya acuan = median biaya semua penyedia aktif (pembelian tetap ke yang termurah). Biaya naik &gt;10% → harga langsung naik; turun &gt;10% selama 3 hari → harga turun bertahap maks 15%.
        </p>
        <div className="mt-3">
          <FormSetelan
            awal={{
              kursManual: s.infoKurs.manual ? String(s.infoKurs.manual) : "",
              cadangan: pct(s.cadangan), minKoin: String(s.minKoin), marginDasar: pct(s.marginDasar), marginTambah: pct(s.marginTambah), titik: String(s.titik),
            }}
          />
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Model & harga jual</h2>
          <Aksi body={{ aksi: "hitung_ulang" }} label="Hitung ulang harga" />
        </div>
        <p className="text-sm text-mute">Biaya &quot;terukur&quot; = dari biaya nyata job terakhir (otomatis). &quot;katalog&quot; = perkiraan awal, akan terkoreksi setelah job pertama.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-mute"><tr><th className="p-2">Model · varian</th><th className="p-2">Penawaran per satuan (termurah dulu)</th><th className="p-2">Contoh</th><th className="p-2">Harga jual</th><th className="p-2">Kunci harga/satuan</th></tr></thead>
            <tbody>
              {MODELS.flatMap((m) =>
                [...new Set(offers.rows.filter((o) => o.model_key === m.key).map((o) => o.variant))].map((v) => {
                  const os = offers.rows.filter((o) => o.model_key === m.key && o.variant === v);
                  const contoh = { ...bawaan(m), ...m.contoh };
                  const satuan = m.satuanDipakai(contoh);
                  const h = t[m.key]?.[v];
                  const hp = h ? hargaDari({ [m.key]: { [v]: { ...h, tersedia: true } } }, s, m.key, { ...contoh, ...varianParam(m.key, v) }) : null;
                  const termurah = os.filter((o) => o.enabled).map((o) => Number(o.cost_usd)).sort((a, b) => a - b)[0];
                  const modal = termurah != null ? termurah * satuan * s.kurs : null;
                  const b = h ? biayaRp(h.acuanUsd, satuan, s) : 0;
                  return (
                    <tr key={`${m.key}-${v}`} className="border-t border-line align-top">
                      <td className="p-2"><div className="font-medium">{m.nama}</div><div className="text-xs text-mute">{v} · per {m.satuan}</div></td>
                      <td className="space-y-1 p-2 text-xs">
                        {os.map((o) => (
                          <div key={o.id} className={o.enabled ? "" : "opacity-50"}>
                            {nama[o.provider_id]}: <b>{usd(Number(o.cost_usd))}</b> ({rp(Number(o.cost_usd) * s.kurs)}) <span className="text-mute">{o.cost_src}</span>{" "}
                            <IsiAksi body={{ aksi: "penawaran", id: o.id }} field="biayaUsd" label="ubah $" lebar="w-20" />{" "}
                            <Aksi body={{ aksi: "penawaran", id: o.id, aktif: !o.enabled }} label={o.enabled ? "off" : "on"} kecil />
                          </div>
                        ))}
                      </td>
                      <td className="p-2 text-xs text-mute">{satuan} {m.satuan === "detik" ? "detik" : m.satuan === "gambar" ? "gambar" : "× 1.000 kar."}</td>
                      <td className="p-2 text-xs">
                        {hp ? (
                          <>
                            <div className="text-base font-bold">🪙 {hp.koin.toLocaleString("id-ID")}</div>
                            <div className="text-mute">acuan {usd(h!.acuanUsd)}/satuan · margin rumus {pct(marginUntuk(b, s))}%</div>
                            {modal != null && <div className="text-lime">modal termurah {rp(modal)} → laba {rp(hp.koin - modal)} ({pct((hp.koin - modal) / hp.koin)}%)</div>}
                            <Aksi body={{ aksi: "acuan_sekarang", model: m.key, varian: v }} label="terapkan biaya sekarang" kecil />
                          </>
                        ) : <span className="text-mute">–</span>}
                      </td>
                      <td className="p-2"><IsiAksi body={{ aksi: "kunci_harga", model: m.key, varian: v }} field="lockKoin" awal={h?.lockKoin ? String(h.lockKoin) : ""} placeholder="otomatis" label="set" step="1" /></td>
                    </tr>
                  );
                }),
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

// Pilihan yang menghasilkan varian tertentu (untuk contoh harga per varian).
function varianParam(model: string, v: string): Record<string, unknown> {
  if (model === "kling-3") {
    const [mode, s] = v.split("-");
    return { mode, suara: s === "suara" };
  }
  if (model === "z-image" || model === "elevenlabs-v4") return {};
  return { resolusi: v };
}
