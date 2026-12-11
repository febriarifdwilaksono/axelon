import Link from "next/link";
import { requireUser, userPlan } from "@/lib/session";
import { usedToday } from "@/lib/quota";
import { AGENTS } from "@/lib/agents";
import { TOOLS } from "@/lib/tools";
import { SignOut } from "@/components/signout";
import { imageProvider } from "@/lib/image";
import { ConnectGuide } from "@/components/connect-guide";
import { MCP_RESOURCE } from "@/lib/auth";
import { saldo } from "@/lib/koin";

export const metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

function Meter({ label, used, limit }: { label: string; used: number; limit: number }) {
  const pct = Math.min(100, Math.round((used / Math.max(limit, 1)) * 100));
  return (
    <div className="card p-5">
      <div className="flex justify-between text-sm">
        <span className="text-mute">{label}</span>
        <span className="font-semibold">{Math.max(limit - used, 0)} sisa</span>
      </div>
      <div className="mt-3 h-2 rounded-full bg-white/10">
        <div className="h-2 rounded-full bg-gradient-to-r from-brand to-brand-2" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-2 text-xs text-mute">{used} dari {limit} dipakai hari ini</div>
    </div>
  );
}

export default async function Dashboard() {
  const user = await requireUser();
  const plan = userPlan(user);
  const used = await usedToday(user.id);
  const imageOn = !!imageProvider();
  const koin = await saldo(user.id);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Halo, {user.name} 👋</h1>
          <p className="text-sm text-mute">
            Paket <span className="font-semibold text-white">{plan.name}</span>
            {plan.id !== "gratis" && user.planUntil && <> · aktif sampai {user.planUntil.toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta" })}</>}
          </p>
        </div>
        <div className="flex gap-2">
          {user.role === "admin" && <Link href="/admin" className="btn-ghost">Admin</Link>}
          {plan.id !== "pro" && <Link href="/harga" className="btn-primary">Upgrade</Link>}
          <SignOut />
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Meter label="Gambar AI hari ini" used={used.image} limit={plan.imagePerDay} />
        <div className="card p-5">
          <div className="text-sm text-mute">Karyawan AI</div>
          <div className="mt-2 text-lg font-semibold">{plan.allAgents ? "Semua 6 karyawan" : "3 karyawan gratis"}</div>
          <div className="mt-1 text-xs text-mute">Chat tanpa batas dari Axelon, dipakai lewat Claude kamu</div>
        </div>
        <Link href="/app/koin" className="card p-5 transition hover:border-brand">
          <div className="flex justify-between text-sm"><span className="text-mute">Koin</span><span className="text-xs text-violet-300">Isi →</span></div>
          <div className="mt-2 text-lg font-semibold">🪙 {koin.toLocaleString("id-ID")}</div>
          <div className="mt-1 text-xs text-mute">Dipakai kalau kuota harian habis</div>
        </Link>
      </div>

      <Link href="/app/proyek" className="card mt-4 flex items-center gap-4 border-brand/50 p-5 transition hover:border-brand">
        <span className="text-3xl">🧑‍🤝‍🧑</span>
        <div>
          <div className="font-semibold">Tim agen & proyek</div>
          <div className="text-sm text-mute">Satu pekerjaan, satu tim: brief sekali, agen kerja per tahap, kamu tinggal setujui</div>
        </div>
        <span className="ml-auto text-mute">→</span>
      </Link>

      <Link href="/app/shopee" className="card mt-4 flex items-center gap-4 border-[#ee4d2d]/40 p-5 transition hover:border-[#ee4d2d]">
        <span className="text-3xl">🛍️</span>
        <div>
          <div className="font-semibold">Toko Shopee</div>
          <div className="text-sm text-mute">Hubungkan toko, pantau pesanan &amp; stok, ubah harga lewat AI ({plan.shopeeShops} toko di paket kamu)</div>
        </div>
        <span className="ml-auto text-mute">→</span>
      </Link>

      <div className="mt-8"><ConnectGuide url={MCP_RESOURCE} /></div>

      <h2 className="mt-12 text-xl font-bold">Karyawan AI</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {AGENTS.map((a) => {
          const locked = !a.free && !plan.allAgents;
          return (
            <Link key={a.slug} href={locked ? "/harga" : "#"} className={`card p-5 transition hover:border-brand ${locked ? "opacity-60" : ""}`}>
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/5 text-2xl">{a.emoji}</span>
                <div>
                  <div className="font-semibold">{a.name}</div>
                  <div className="text-sm text-mute">{a.role}</div>
                </div>
                {locked && <span className="ml-auto text-xs text-mute">🔒 Hemat+</span>}
              </div>
              {!locked && <p className="mt-3 text-xs text-mute">Di Claude: &quot;panggil {a.name} dari Axelon&quot;</p>}
            </Link>
          );
        })}
      </div>

      <h2 className="mt-12 text-xl font-bold">Gambar AI</h2>
      <Link href="/app/gambar-ai" className="card mt-4 flex items-center gap-4 p-5 transition hover:border-brand">
        <span className="text-3xl">🎨</span>
        <div>
          <div className="font-semibold">Buat gambar dari teks</div>
          <div className="text-sm text-mute">{imageOn ? "Tulis deskripsi, AI buatkan gambarnya." : "Segera aktif."}</div>
        </div>
      </Link>

      <h2 className="mt-12 text-xl font-bold">Alat gratis tanpa batas</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {TOOLS.map((t) => (
          <Link key={t.slug} href={`/alat/${t.slug}`} className="card p-4 transition hover:border-brand">
            <div className="text-xl">{t.icon}</div>
            <div className="mt-2 text-sm font-semibold">{t.name}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
