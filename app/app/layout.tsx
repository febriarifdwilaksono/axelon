import Link from "next/link";
import { AKTIF_PLANS, PLANS, type PlanId } from "@/lib/plans";
import { requireUser, userPlan } from "@/lib/session";
import { saldo } from "@/lib/koin";
import { getProfil } from "@/lib/profil";
import { listProjects } from "@/lib/projects";
import { daftarLangganan } from "@/lib/langganan";
import { getTeam } from "@/lib/teams";
import { AppNav, type NavGroup } from "@/components/app-nav";
import { SignOut } from "@/components/signout";
import { Bantuan } from "@/components/bantuan";
import { KABAR } from "@/lib/kabar";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const plan = await userPlan(user);
  const [koin, profil, projects, langganan] = await Promise.all([saldo(user.id), getProfil(user.id), listProjects(user.id, 300), daftarLangganan(user.id)]);
  const profilKurang = Object.keys(profil).length < 3;
  const groups: NavGroup[] = [
    {
      items: [
        { href: "/app", label: "Beranda", icon: "🏠" },
        { href: "/app/karyawan", label: "Agen AI", icon: "🧑‍💼" },
        { href: "/app/drive", label: "Drive", icon: "🗂️" },
        { href: "/app/sambung", label: "Konektor MCP", icon: "🔗" },
        { href: "/app/studio", label: "Studio AI", icon: "✨", badge: "Baru" },
        { href: "/app/gambar-ai", label: "Studio Gambar", icon: "🖼️" },
        { href: "/app/chat", label: "Chat Agen", icon: "💬", badge: "Baru" },
        { href: "/app/transkrip", label: "Transkrip Video", icon: "📝", badge: "Baru" },
        { href: "/alat", label: "Alat Gratis", icon: "🧰" },
      ],
    },
    {
      title: "Pengaturan",
      items: [
        { href: "/app/profil", label: "Profil Bisnis", icon: "🏪", ...(profilKurang ? { badge: "Lengkapi" } : {}) },
        { href: "/app/pengaturan", label: "Pengaturan", icon: "⚙️" },
        ...(user.role === "admin" ? [{ href: "/admin", label: "Admin", icon: "🛡️" }] : []),
      ],
    },
  ];
  const navProjects = projects.map((p) => ({ id: Number(p.id), title: p.title, status: p.status, emoji: getTeam(p.team)?.emoji ?? "📁", induk: p.induk_id ? Number(p.induk_id) : null }));

  // Kartu dompet: saldo koin + langganan dengan sisa hari (paling lama habis ditampilkan duluan).
  const subs = langganan
    .map((x) => ({ nama: PLANS[x.plan as PlanId]?.name ?? x.plan, hari: Math.max(0, Math.ceil((new Date(x.until).getTime() - Date.now()) / 86_400_000)) }))
    .sort((a, b) => a.hari - b.hari);
  const wallet = (
    <div className="rounded-2xl border border-line bg-gradient-to-br from-brand/15 via-panel to-panel p-3">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-mute">Saldo koin</span>
        <Link href="/app/koin" className="text-[11px] text-mute hover:text-white">Riwayat</Link>
      </div>
      <div className="mt-1 flex items-end justify-between gap-2">
        <div className="text-2xl font-extrabold text-lime">🪙 {koin.toLocaleString("id-ID")}</div>
        <Link href="/app/koin" className="rounded-lg bg-brand px-2.5 py-1 text-xs font-semibold text-white hover:bg-brand/85">+ Isi</Link>
      </div>
      <div className="text-[11px] text-mute">1 koin = Rp1</div>
      <div className="mt-2.5 space-y-1.5">
        {subs.length === 0 ? (
          <Link href="/harga" className="flex items-center justify-between rounded-xl bg-white/5 px-2.5 py-2 text-xs hover:bg-white/10">
            <span>Paket <b>Gratis</b></span>
            <span className="font-semibold text-violet-300">Upgrade ›</span>
          </Link>
        ) : (
          subs.map((s) => (
            <Link key={s.nama} href="/harga" title="Perpanjang atau lihat paket" className="flex items-center gap-2 rounded-xl bg-white/5 px-2.5 py-2 text-xs hover:bg-white/10">
              <span className="text-lime">✓</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{s.nama}</span>
                <span className={`block text-[10px] ${s.hari <= 7 ? "text-orange-300" : "text-mute"}`}>Sisa {s.hari} hari</span>
              </span>
              <span className="text-mute">›</span>
            </Link>
          ))
        )}
        {subs.length > 0 && AKTIF_PLANS.some((x) => x !== "gratis" && !(plan.ids ?? []).includes(x)) && (
          <Link href="/harga" className="block text-center text-[11px] text-violet-300 hover:text-white">+ Tambah platform</Link>
        )}
      </div>
    </div>
  );
  const footer = (
    <div className="flex items-center gap-2 px-1">
      <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand/30 text-xs font-bold">{user.name.slice(0, 1).toUpperCase()}</div>
      <div className="min-w-0 flex-1 text-xs">
        <div className="truncate font-semibold">{user.name}</div>
        <div className="truncate text-mute">{user.email}</div>
      </div>
      <SignOut compact />
    </div>
  );
  return (
    <div className="lg:flex">
      <AppNav groups={groups} projects={navProjects} wallet={wallet} footer={footer} />
      <main className="min-w-0 flex-1 pb-16">{children}</main>
      <Bantuan wa={process.env.NEXT_PUBLIC_WA_ADMIN} kabar={KABAR} email={user.email} />
    </div>
  );
}
