import Link from "next/link";
import { requireUser } from "@/lib/session";
import { AKTIF_PLANS, PLANS, rupiah, type PlanId } from "@/lib/plans";
import { daftarLangganan } from "@/lib/langganan";
import { riwayat, saldo } from "@/lib/koin";
import { daftarPerangkat, MAX_PERANGKAT } from "@/lib/perangkat";
import { getProfil } from "@/lib/profil";
import { countActive } from "@/lib/projects";
import { BASE_URL } from "@/lib/auth";
import { CopyButton } from "@/components/copy-button";
import { GantiSandi } from "@/components/ganti-sandi";

export const metadata = { title: "Pengaturan" };
export const dynamic = "force-dynamic";

const BAGIAN = [
  { id: "akun", label: "Akun", ikon: "👤" },
  { id: "langganan", label: "Langganan", ikon: "⭐" },
  { id: "koin", label: "Koin", ikon: "🪙" },
  { id: "konektor", label: "Konektor AI", ikon: "🔗" },
  { id: "bisnis", label: "Profil bisnis", ikon: "🏪" },
  { id: "keamanan", label: "Keamanan", ikon: "🔒" },
];

function Kartu({ id, judul, sub, children }: { id: string; judul: string; sub?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="card scroll-mt-20 p-5">
      <h2 className="text-lg font-bold">{judul}</h2>
      {sub && <p className="mt-0.5 text-sm text-mute">{sub}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default async function Pengaturan({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const [subs, koin, log, devs, profil, aktif] = await Promise.all([daftarLangganan(user.id), saldo(user.id), riwayat(user.id, 5), daftarPerangkat(user.id), getProfil(user.id), countActive(user.id)]);
  const punya = new Set(subs.map((s) => s.plan));
  const belum = AKTIF_PLANS.filter((p) => p !== "gratis" && !punya.has(p));
  const isiProfil = Object.keys(profil).length;
  const mcpUrl = `${BASE_URL}/api/mcp`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 lg:px-8">
      <h1 className="text-2xl font-bold">⚙️ Pengaturan</h1>
      <p className="mt-1 text-sm text-mute">Akun, langganan, koin, konektor, dan keamanan dalam satu halaman.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[12rem_1fr]">
        <nav className="-mx-4 flex gap-1 overflow-x-auto px-4 lg:sticky lg:top-6 lg:mx-0 lg:flex-col lg:self-start lg:px-0" aria-label="Bagian pengaturan">
          {BAGIAN.map((b) => (
            <a key={b.id} href={`#${b.id}`} className="shrink-0 rounded-xl px-3 py-1.5 text-sm text-mute hover:bg-white/5 hover:text-white">{b.ikon} {b.label}</a>
          ))}
        </nav>

        <div className="min-w-0 space-y-5">
          <Kartu id="akun" judul="Akun" sub="Nama tampil di dashboard dan hasil kerja agen tidak memakai nama ini.">
            <form action="/api/akun" method="post" className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <label className="block">
                <span className="label">Nama</span>
                <input name="nama" defaultValue={user.name} minLength={2} maxLength={60} required className="input" />
              </label>
              <label className="block">
                <span className="label">Email (tidak bisa diubah)</span>
                <input value={user.email} readOnly className="input opacity-70" />
              </label>
              <button className="btn-primary">Simpan</button>
            </form>
            {sp.ok === "akun" && <p className="mt-2 text-sm text-lime">Nama tersimpan.</p>}
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-xl border border-line/60 p-3"><div className="text-lg font-bold">{aktif}</div><div className="text-mute">proyek berjalan</div></div>
              <div className="rounded-xl border border-line/60 p-3"><div className="text-lg font-bold">{subs.length}</div><div className="text-mute">platform aktif</div></div>
              <div className="rounded-xl border border-line/60 p-3"><div className="text-lg font-bold">{devs.length}/{MAX_PERANGKAT}</div><div className="text-mute">perangkat</div></div>
            </div>
          </Kartu>

          <Kartu id="langganan" judul="Langganan" sub="Satu akun boleh berlangganan beberapa platform sekaligus.">
            {subs.length === 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/[0.03] p-4">
                <div><div className="font-semibold">Paket Gratis</div><div className="text-xs text-mute">{PLANS.gratis.tagline}</div></div>
                <Link href="/harga" className="btn-primary">Lihat paket</Link>
              </div>
            ) : (
              <ul className="space-y-2">
                {subs.map((s) => {
                  const p = PLANS[s.plan as PlanId];
                  const hari = Math.max(0, Math.ceil((new Date(s.until).getTime() - Date.now()) / 86_400_000));
                  return (
                    <li key={s.plan} className="flex flex-wrap items-center gap-3 rounded-xl bg-white/[0.03] p-4">
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold">{p?.name ?? s.plan}</div>
                        <div className="text-xs text-mute">Aktif s/d {new Date(s.until).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "long" })} · <span className={hari <= 7 ? "text-orange-300" : ""}>sisa {hari} hari</span></div>
                      </div>
                      <Link href="/harga" className="btn-ghost px-3 py-1.5 text-xs">Perpanjang</Link>
                    </li>
                  );
                })}
              </ul>
            )}
            {belum.length > 0 && (
              <div className="mt-4">
                <div className="text-xs font-semibold text-mute">Tambah platform</div>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {belum.map((id) => (
                    <Link key={id} href="/harga" className="rounded-xl border border-line p-3 text-sm transition hover:border-brand">
                      <div className="font-semibold">{PLANS[id].name}</div>
                      <div className="text-xs text-mute">{rupiah(PLANS[id].price)}/bulan</div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </Kartu>

          <Kartu id="koin" judul="Koin" sub="1 koin = Rp1. Dipakai untuk gambar di luar jatah harian, suara, dan klip video AI.">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-3xl font-extrabold text-lime">🪙 {koin.toLocaleString("id-ID")}</div>
              <Link href="/app/koin" className="btn-primary">+ Isi koin</Link>
            </div>
            {log.length > 0 && (
              <ul className="mt-4 divide-y divide-line/50 text-sm">
                {log.map((x, i) => (
                  <li key={i} className="flex items-center gap-3 py-2">
                    <span className="min-w-0 flex-1 truncate text-mute">{x.reason}</span>
                    <span className={x.amount < 0 ? "text-red-300" : "text-lime"}>{x.amount > 0 ? "+" : ""}{x.amount.toLocaleString("id-ID")}</span>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/app/koin" className="mt-2 inline-block text-xs text-mute hover:text-white">Riwayat lengkap →</Link>
          </Kartu>

          <Kartu id="konektor" judul="Konektor AI" sub="Satu URL untuk semua platform. Pasang sekali di Claude atau ChatGPT.">
            <div className="flex flex-wrap items-center gap-2">
              <code className="rounded-lg bg-ink px-3 py-2 text-sm text-lime">{mcpUrl}</code>
              <CopyButton text={mcpUrl} />
              <Link href="/app/sambung" className="btn-ghost text-xs">Cara pasang</Link>
            </div>
            <p className="mt-2 text-xs text-mute">Konektor ikut login akunmu. Kalau perangkat yang memasangnya dikeluarkan, konektor minta login ulang.</p>
          </Kartu>

          <Kartu id="bisnis" judul="Profil bisnis" sub="Dipakai semua agen di setiap proyek supaya brief tidak perlu diulang.">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm">{isiProfil >= 3 ? <span className="text-lime">✓ Sudah diisi ({isiProfil} kolom)</span> : <span className="text-orange-300">Belum lengkap ({isiProfil} kolom)</span>}</div>
              <Link href="/app/profil" className="btn-ghost text-xs">{isiProfil >= 3 ? "Ubah profil" : "Lengkapi profil"}</Link>
            </div>
          </Kartu>

          <Kartu id="keamanan" judul="Keamanan" sub={`Maksimal ${MAX_PERANGKAT} perangkat login bersamaan. Akun tidak untuk dipakai bersama.`}>
            <GantiSandi />
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line/60 pt-4 text-sm">
              <span className="text-mute">{devs.length} perangkat sedang login</span>
              <Link href="/app/profil#perangkat" className="btn-ghost text-xs">Kelola perangkat</Link>
            </div>
          </Kartu>
        </div>
      </div>
    </div>
  );
}
