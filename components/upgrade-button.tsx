import Link from "next/link";
import { PLANS, rupiah, type PlanId } from "@/lib/plans";

export function UpgradeButton({ plan, loggedIn, email }: { plan: PlanId; loggedIn: boolean; email?: string }) {
  if (!loggedIn) return <Link href="/daftar?next=/harga" className="btn-primary w-full">Daftar dulu</Link>;
  const wa = process.env.NEXT_PUBLIC_WA_ADMIN;
  const p = PLANS[plan];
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
