import Link from "next/link";
import { requireUser, userPlan } from "@/lib/session";
import { HARGA, PAKET_ISI, riwayat, saldo } from "@/lib/koin";
import { rupiah } from "@/lib/plans";
import { payReady } from "@/lib/pay";

export const metadata = { title: "Koin" };
export const dynamic = "force-dynamic";

export default async function Koin({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const sp = await searchParams;
  const auto = payReady();
  const user = await requireUser();
  const plan = await userPlan(user);
  const [s, log] = await Promise.all([saldo(user.id), riwayat(user.id)]);
  const wa = process.env.NEXT_PUBLIC_WA_ADMIN;
  const link = (n: number) =>
    `https://wa.me/${wa}?text=${encodeURIComponent(`Halo admin Axelon, saya mau isi ${n.toLocaleString("id-ID")} koin (${rupiah(n)}). Email akun: ${user.email}`)}`;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 lg:px-8">
      <div className="card mt-4 p-6">
        <div className="text-sm text-mute">Saldo koin</div>
        <div className="mt-1 text-4xl font-extrabold">🪙 {s.toLocaleString("id-ID")}</div>
        <p className="mt-2 text-sm text-mute">1 koin = Rp1. Koin dipakai otomatis kalau kuota harian paket {plan.name} sudah habis.</p>
      </div>

      <h2 className="mt-8 text-lg font-bold">Harga pemakaian</h2>
      <div className="card mt-3 divide-y divide-line/60 text-sm">
        <div className="flex justify-between p-4"><span>Gambar AI (setelah {plan.imagePerDay} gratis per hari)</span><span className="font-semibold">{HARGA.gambar} koin</span></div>
        <div className="flex justify-between p-4"><span>Chat karyawan & tim agen lewat Claude / ChatGPT</span><span className="font-semibold text-lime">Gratis</span></div>
        <div className="flex justify-between p-4"><span>Studio AI: video, suara & gambar model premium</span><Link href="/app/studio" className="font-semibold text-violet-300">Lihat harga →</Link></div>
      </div>

      <h2 className="mt-8 text-lg font-bold">Isi koin</h2>
      {sp.err && <div className="card mt-3 border-red-400/40 p-3 text-sm text-red-300">Pembayaran belum bisa dibuat. Coba lagi sebentar.</div>}
      {auto ? (
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {PAKET_ISI.map((n) => (
            <form key={n} action="/api/bayar" method="post">
              <input type="hidden" name="kind" value="koin" />
              <input type="hidden" name="amount" value={n} />
              <button className="card w-full p-4 text-center transition hover:border-brand">
                <div className="text-lg font-bold">{n.toLocaleString("id-ID")}</div>
                <div className="text-xs text-mute">{rupiah(n)}</div>
                <div className="mt-1 text-xs text-mute">≈ {Math.floor(n / HARGA.gambar)} gambar</div>
              </button>
            </form>
          ))}
        </div>
      ) : wa ? (
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {PAKET_ISI.map((n) => (
            <a key={n} href={link(n)} target="_blank" rel="noopener" className="card p-4 text-center transition hover:border-brand">
              <div className="text-lg font-bold">{n.toLocaleString("id-ID")}</div>
              <div className="text-xs text-mute">{rupiah(n)}</div>
              <div className="mt-1 text-xs text-mute">≈ {Math.floor(n / HARGA.gambar)} gambar</div>
            </a>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-sm text-mute">Pengisian koin segera tersedia.</p>
      )}
      <p className="mt-2 text-xs text-mute">{auto ? "Bayar pakai QRIS (semua e-wallet & m-banking) atau transfer VA. Koin masuk otomatis setelah lunas." : "Pembayaran lewat admin (transfer/QRIS). Koin masuk setelah pembayaran dicek."} Koin tidak bisa diuangkan.</p>

      <h2 className="mt-8 text-lg font-bold">Riwayat</h2>
      {log.length === 0 ? (
        <p className="mt-3 text-sm text-mute">Belum ada transaksi.</p>
      ) : (
        <div className="card mt-3 divide-y divide-line/60 text-sm">
          {log.map((l, i) => (
            <div key={i} className="flex items-center justify-between gap-3 p-3">
              <div>
                <div>{l.reason}</div>
                <div className="text-xs text-mute">{new Date(l.created_at).toLocaleString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short" })}</div>
              </div>
              <div className="text-right">
                <div className={l.amount > 0 ? "font-semibold text-lime" : "font-semibold"}>{l.amount > 0 ? "+" : ""}{l.amount.toLocaleString("id-ID")}</div>
                <div className="text-xs text-mute">saldo {l.balance.toLocaleString("id-ID")}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
