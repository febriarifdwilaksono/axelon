import Link from "next/link";
import { PLANS, rupiah, minMonths, type PlanId } from "@/lib/plans";
import { payReady } from "@/lib/pay";

export function UpgradeButton({ plan, loggedIn, email, next = "/harga", label }: { plan: PlanId; loggedIn: boolean; email?: string; next?: string; label?: string }) {
  if (!loggedIn) return <Link href={`/daftar?next=${encodeURIComponent(next)}`} className="btn-primary w-full">{label ?? "Daftar dulu"}</Link>;
  const p = PLANS[plan];
  const m = minMonths(p);
  const total = p.price * m;
  if (payReady())
    return (
      <form action="/api/bayar" method="post" className="w-full">
        <input type="hidden" name="kind" value="plan" />
        <input type="hidden" name="plan" value={plan} />
        <input type="hidden" name="months" value={m} />
        <button className="btn-primary w-full">Bayar {rupiah(total)}{m > 1 ? ` (${m} bulan)` : ""} · QRIS/VA</button>
      </form>
    );
  const wa = process.env.NEXT_PUBLIC_WA_ADMIN;
  if (!wa) return <span className="btn-ghost w-full">Segera tersedia</span>;
  const text = encodeURIComponent(
    `Halo admin Axelon, saya mau upgrade ke paket ${p.name} (${rupiah(p.price)}/bulan${m > 1 ? `, ${m} bulan = ${rupiah(total)}` : ""}). Email akun: ${email ?? ""}`,
  );
  return (
    <a href={`https://wa.me/${wa}?text=${text}`} target="_blank" rel="noopener" className="btn-primary w-full">
      Upgrade ke {p.name}
    </a>
  );
}
