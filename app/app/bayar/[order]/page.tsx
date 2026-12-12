import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { getPayment, settle } from "@/lib/pay";
import { rupiah, PLANS, type PlanId } from "@/lib/plans";

export const metadata = { title: "Status pembayaran" };
export const dynamic = "force-dynamic";

export default async function Bayar({ params, searchParams }: { params: Promise<{ order: string }>; searchParams: Promise<Record<string, string>> }) {
  const user = await requireUser();
  const { order } = await params;
  const sp = await searchParams;
  let p = await getPayment(user.id, order);
  if (!p) notFound();
  const trx = sp.trx_id || sp.trxId;
  if (p.status !== "paid" && trx) {
    await settle(order, trx).catch(() => null);
    p = (await getPayment(user.id, order))!;
  }
  const what = p.kind === "koin" ? `${Number(p.item).toLocaleString("id-ID")} koin` : `Paket ${PLANS[p.item.split(":")[0] as PlanId]?.name ?? p.item} ${Number(p.item.split(":")[1] || 1)} bulan`;
  const paid = p.status === "paid";
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <div className="text-5xl">{paid ? "✅" : "⏳"}</div>
      <h1 className="mt-4 text-2xl font-bold">{paid ? "Pembayaran berhasil" : "Menunggu pembayaran"}</h1>
      <p className="mt-2 text-mute">{what} · {rupiah(p.amount)}</p>
      <p className="mt-1 text-xs text-mute">No. pesanan {p.order_id}</p>
      {!paid && <p className="mt-4 text-sm text-mute">Kalau sudah bayar, status berubah otomatis dalam 1–2 menit. Muat ulang halaman ini.</p>}
      <div className="mt-8 flex justify-center gap-2">
        <Link href={p.kind === "koin" ? "/app/koin" : "/app"} className="btn-primary">{paid ? "Lanjut" : "Kembali"}</Link>
        {!paid && <a href={`/app/bayar/${p.order_id}`} className="btn-ghost">Muat ulang</a>}
      </div>
    </div>
  );
}
