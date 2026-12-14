import { getUser } from "@/lib/session";
import { pool } from "@/lib/db";
import { hitungUlangAcuan, hitungUlangSemua, segarkanKurs, simpanSetelanHarga, tambahPenyedia, terapkanAcuanSekarang } from "@/lib/studio/server";

export async function POST(req: Request) {
  const admin = await getUser();
  if (!admin || admin.role !== "admin") return Response.json({ error: "Bukan admin" }, { status: 403 });
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b) return Response.json({ error: "Data tidak valid" }, { status: 400 });
  const num = (v: unknown) => (v === "" || v == null ? NaN : Number(v));
  try {
    switch (b.aksi) {
      case "setelan":
        await simpanSetelanHarga(
          { cadangan: num(b.cadangan) / 100, marginDasar: num(b.marginDasar) / 100, marginTambah: num(b.marginTambah) / 100, titik: num(b.titik), minKoin: num(b.minKoin), suaraBlok: num(b.suaraBlok) },
          Number.isFinite(num(b.kursManual)) ? num(b.kursManual) : null,
        );
        break;
      case "kurs":
        await segarkanKurs();
        break;
      case "penyedia_tambah": {
        const key = String(b.apiKey ?? "").trim();
        if (key.length < 10) return Response.json({ error: "Kunci API terlalu pendek" }, { status: 400 });
        await tambahPenyedia(String(b.kind ?? ""), String(b.nama ?? ""), key, num(b.usdPerKredit));
        await hitungUlangSemua();
        break;
      }
      case "penyedia_aktif":
        await pool.query(`update ai_provider set enabled=$2, fail_count=0, cooldown_until=null where id=$1`, [num(b.id), b.aktif === true]);
        await hitungUlangSemua();
        break;
      case "penyedia_hapus":
        await pool.query(`delete from ai_provider where id=$1`, [num(b.id)]);
        await hitungUlangSemua();
        break;
      case "penawaran": {
        const cost = num(b.biayaUsd);
        const r = await pool.query<{ model_key: string; variant: string }>(
          `update ai_offer set enabled=coalesce($2, enabled), cost_usd=case when $3::numeric > 0 then $3::numeric else cost_usd end,
             cost_src=case when $3::numeric > 0 then 'manual' else cost_src end, updated_at=now() where id=$1 returning model_key, variant`,
          [num(b.id), typeof b.aktif === "boolean" ? b.aktif : null, Number.isFinite(cost) ? cost : null],
        );
        if (r.rows[0]) await hitungUlangAcuan(r.rows[0].model_key, r.rows[0].variant);
        break;
      }
      case "kunci_harga": {
        const k = num(b.lockKoin);
        await pool.query(`update ai_price set lock_koin=$3, updated_at=now() where model_key=$1 and variant=$2`, [String(b.model), String(b.varian), Number.isFinite(k) && k > 0 ? Math.round(k) : null]);
        break;
      }
      case "acuan_sekarang":
        await terapkanAcuanSekarang(String(b.model), String(b.varian));
        break;
      case "hitung_ulang":
        await hitungUlangSemua();
        break;
      default:
        return Response.json({ error: "Aksi tidak dikenal" }, { status: 400 });
    }
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "Gagal" }, { status: 500 });
  }
  return Response.json({ ok: true });
}
