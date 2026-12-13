import Link from "next/link";
import { AKTIF_PLANS } from "@/lib/plans";
import { requireUser, userPlan } from "@/lib/session";
import { saldo } from "@/lib/koin";
import { getProfil } from "@/lib/profil";
import { AppNav, type NavGroup } from "@/components/app-nav";
import { SignOut } from "@/components/signout";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const plan = await userPlan(user);
  const [koin, profil] = await Promise.all([saldo(user.id), getProfil(user.id)]);
  const profilKurang = Object.keys(profil).length < 3;
  const groups: NavGroup[] = [
    { items: [{ href: "/app", label: "Beranda", icon: "🏠" }] },
    {
      title: "Kerja",
      items: [
        { href: "/app/proyek", label: "Proyek", icon: "📋" },
        { href: "/app/karyawan", label: "Platform AI", icon: "🧩" },
        { href: "/app/studio", label: "Studio AI", icon: "✨", badge: "Baru" },
        { href: "/app/gambar-ai", label: "Gambar AI", icon: "🎨" },
      ],
    },
    {
      title: "Pengaturan",
      items: [
        { href: "/app/profil", label: "Profil Bisnis", icon: "🏪", ...(profilKurang ? { badge: "Lengkapi" } : {}) },
        { href: "/app/sambung", label: "Sambungkan AI", icon: "🔗" },
        { href: "/app/koin", label: "Koin", icon: "🪙", badge: koin.toLocaleString("id-ID") },
      ],
    },
    {
      title: "Lainnya",
      items: [
        { href: "/alat", label: "Alat Gratis", icon: "🧰" },
        ...(user.role === "admin" ? [{ href: "/admin", label: "Admin", icon: "🛡️" }] : []),
      ],
    },
  ];
  const footer = (
    <div className="space-y-2 px-1">
      <div className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2 text-xs">
        <span>Paket <b>{plan.name}</b></span>
        {AKTIF_PLANS.some((x) => x !== "gratis" && !(plan.ids ?? []).includes(x)) && <Link href="/harga" className="font-semibold text-violet-300 hover:text-white">Upgrade</Link>}
      </div>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1 text-xs">
          <div className="truncate font-semibold">{user.name}</div>
          <div className="truncate text-mute">{user.email}</div>
        </div>
        <SignOut compact />
      </div>
    </div>
  );
  return (
    <div className="lg:flex">
      <AppNav groups={groups} footer={footer} />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
