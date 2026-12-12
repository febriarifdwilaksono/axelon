import Link from "next/link";
import { PLANS, AKTIF_PLANS, minMonths, rupiah } from "@/lib/plans";
import { getUser, userPlan } from "@/lib/session";
import { UpgradeButton } from "@/components/upgrade-button";

export const metadata = {
  title: "Harga",
  description: "Harga Axelon: mulai gratis, Tim AI Ebook & Modul Rp15.000/bulan (minimal 3 bulan). Bayar via QRIS atau Virtual Account.",
  alternates: { canonical: "https://axelon.online/harga" },
};

export default async function Harga() {
  const user = await getUser().catch(() => null);
  const current = user ? (await userPlan(user)).ids ?? [] : [];
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold">Harga yang masuk akal</h1>
        <p className="mt-3 text-mute">Mulai gratis. Upgrade kalau sudah terasa manfaatnya.</p>
      </div>
      <div className="mx-auto mt-12 grid max-w-5xl gap-5 md:grid-cols-3">
        {AKTIF_PLANS.map((id) => PLANS[id]).map((p) => (
          <div
            key={p.id}
            className={`card flex flex-col p-6 ${p.id === "ebook" ? "border-brand shadow-[0_0_40px_-10px_#7c5cff]" : ""}`}
          >
            {p.id === "ebook" && (
              <span className="mb-3 w-fit rounded-full bg-brand px-2.5 py-0.5 text-xs font-semibold">Paling pas</span>
            )}
            <h2 className="text-xl font-bold">{p.name}</h2>
            <p className="mt-1 text-sm text-mute">{p.tagline}</p>
            <div className="mt-5 text-4xl font-extrabold">
              {p.price === 0 ? "Rp0" : rupiah(p.price)}
              <span className="text-base font-medium text-mute">/bulan</span>
            </div>
            {minMonths(p) > 1 && <div className="mt-1 text-xs text-mute">Minimal {minMonths(p)} bulan · bayar {rupiah(p.price * minMonths(p))} di muka</div>}
            <ul className="mt-6 flex-1 space-y-2 text-sm">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2">
                  <span className="text-lime">✓</span>
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-6">
              {current.includes(p.id) ? (
                <span className="btn-ghost w-full">Paket kamu sekarang</span>
              ) : p.id === "gratis" ? (
                <Link href={user ? "/app" : "/daftar"} className="btn-ghost w-full">
                  {user ? "Ke Dashboard" : "Daftar Gratis"}
                </Link>
              ) : (
                <UpgradeButton plan={p.id} loggedIn={!!user} email={user?.email} />
              )}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-8 text-center text-sm text-mute">
        Boleh langganan lebih dari satu platform, mis. TikTok + Ebook; masing-masing punya masa aktif sendiri dan haknya digabung di satu akun. Kuota direset tiap hari jam 00.00 WIB. Pembayaran otomatis via QRIS dan Virtual Account.
      </p>
    </div>
  );
}
