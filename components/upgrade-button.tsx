import Link from "next/link";
import { PLANS, rupiah, type PlanId } from "@/lib/plans";
import { payReady } from "@/lib/pay";

export function UpgradeButton({ plan, loggedIn, email }: { plan: PlanId; loggedIn: boolean; email?: string }) {
  if (!loggedIn) return <Link href="/daftar?next=/harga" className="btn-primary w-full">Daftar dulu</Link>;
  const p = PLANS[plan];
  if (payReady())
    return (
      <form action="/api/bayar" method="post" className="w-full">
        <input type="hidden" name="kind" value="plan" />
        <input type="hidden" name="plan" value={plan} />
        <button className="btn-primary w-full">Bayar {rupiah(p.price)} · QRIS/VA</button>
      </form>
    );
  const wa = process.env.NEXT_PUBLIC_WA_ADMIN;
  if (!wa) return <span className="btn-ghost w-full">Segera tersedia</span>;
  const text = encodeURIComponent(
    `Halo admin Axelon, saya mau upgrade ke paket ${p.name} (${rupiah(p.price)}/bulan). Email akun: ${email ?? ""}`,
  );
  return (
    <a href={`https://wa.me/${wa}?text=${text}`} target="_blank" rel="noopener" className="btn-primary w-full">
      Upgrade ke {p.name}
    </a>
  );
}
