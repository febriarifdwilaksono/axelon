"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "./logo";

export type NavItem = { href: string; label: string; icon: string; badge?: string };
export type NavGroup = { title?: string; items: NavItem[] };
export type NavProject = { id: number; title: string; status: string; emoji: string; induk?: number | null };

function isActive(path: string, href: string) {
  if (href === "/app") return path === "/app";
  return path === href || path.startsWith(href + "/");
}

function Items({ groups, path, onPick }: { groups: NavGroup[]; path: string; onPick?: () => void }) {
  return (
    <nav className="space-y-4">
      {groups.map((g, i) => (
        <div key={i}>
          {g.title && <div className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-mute/70">{g.title}</div>}
          <div className="space-y-0.5">
            {g.items.map((it) => {
              const on = isActive(path, it.href);
              return (
                <Link
                  key={it.href}
                  href={it.href}
                  onClick={onPick}
                  className={`flex items-center gap-3 rounded-xl px-3 py-1.5 text-sm transition ${on ? "bg-brand/15 font-semibold text-white" : "text-mute hover:bg-white/5 hover:text-white"}`}
                >
                  <span className="w-5 text-center text-base">{it.icon}</span>
                  <span className="flex-1">{it.label}</span>
                  {it.badge && <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-white">{it.badge}</span>}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

const DOT: Record<string, string> = { jalan: "bg-brand-2", review: "bg-orange-300", selesai: "bg-lime" };

/**
 * Daftar proyek di sidebar: hanya proyek utama. Pekerjaan (ebook, konten, dll) ada DI DALAM proyeknya
 * dan baru tampil (menjorok) saat proyek itu dibuka atau saat dicari.
 */
function Projects({ projects, path, onPick }: { projects: NavProject[]; path: string; onPick?: () => void }) {
  const [q, setQ] = useState("");
  const [semua, setSemua] = useState(false);
  const cari = q.trim().toLowerCase();
  const ids = new Set(projects.map((p) => p.id));
  const utama = projects.filter((p) => !p.induk || !ids.has(p.induk));
  const anak = new Map<number, NavProject[]>();
  for (const p of projects) if (p.induk && ids.has(p.induk)) anak.set(p.induk, [...(anak.get(p.induk) ?? []), p]);
  const cocok = (p: NavProject) => p.title.toLowerCase().includes(cari) || `#${p.id}`.includes(cari);
  const hasil = utama.filter((p) => !cari || cocok(p) || (anak.get(p.id) ?? []).some(cocok));
  const aktif = Number(path.match(/^\/app\/proyek\/(\d+)/)?.[1] ?? 0);
  const indukAktif = projects.find((p) => p.id === aktif)?.induk ?? aktif;
  // 6 teratas, plus proyek yang sedang dibuka kalau tidak termasuk.
  const tampil = semua || cari ? hasil : [...hasil.slice(0, 6), ...hasil.slice(6).filter((p) => p.id === indukAktif)];
  const Baris = ({ p, kecil = false }: { p: NavProject; kecil?: boolean }) => {
    const on = aktif === p.id;
    const n = anak.get(p.id)?.length ?? 0;
    return (
      <Link
        href={`/app/proyek/${p.id}`}
        onClick={onPick}
        className={`flex items-center gap-2.5 rounded-xl py-1.5 pr-3 transition ${kecil ? "ml-5 pl-2 text-xs" : "px-3 text-sm"} ${on ? "bg-brand/15 font-semibold text-white" : "text-mute hover:bg-white/5 hover:text-white"}`}
      >
        <span className={`${kecil ? "w-4" : "w-5"} text-center`}>{kecil ? p.emoji : n ? "📁" : p.emoji}</span>
        <span className="min-w-0 flex-1 truncate">{p.title}</span>
        {!kecil && n > 0 && <span className="rounded-full bg-white/10 px-1.5 text-[10px]" title={`${n} pekerjaan`}>{n}</span>}
        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${DOT[p.status] ?? "bg-mute"}`} title={p.status === "selesai" ? "Selesai" : p.status === "review" ? "Menunggu persetujuan" : "Berjalan"} />
      </Link>
    );
  };
  return (
    <div>
      <div className="flex items-center justify-between px-3 pb-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-mute/70">Proyek</span>
        <Link href="/app/proyek/baru" onClick={onPick} title="Proyek baru" aria-label="Proyek baru" className="grid h-6 w-6 place-items-center rounded-lg text-mute hover:bg-white/10 hover:text-white">
          +
        </Link>
      </div>
      {utama.length > 4 && (
        <div className="px-1 pb-1.5">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari proyek…" aria-label="Cari proyek" className="w-full rounded-lg border border-line bg-ink px-2.5 py-1.5 text-xs outline-none focus:border-brand" />
        </div>
      )}
      {projects.length === 0 ? (
        <Link href="/app/proyek/baru" onClick={onPick} className="mx-1 block rounded-xl border border-dashed border-line px-3 py-2.5 text-xs text-mute hover:border-brand hover:text-white">
          Belum ada proyek. <span className="text-violet-300">Mulai sekarang →</span>
        </Link>
      ) : (
        <div className="space-y-0.5">
          {tampil.map((p) => {
            const kerja = anak.get(p.id) ?? [];
            const buka = indukAktif === p.id || (!!cari && kerja.some(cocok));
            return (
              <div key={p.id}>
                <Baris p={p} />
                {buka && kerja.filter((k) => !cari || cocok(k) || cocok(p)).map((k) => <Baris key={k.id} p={k} kecil />)}
                {buka && !cari && (
                  <Link href={`/app/proyek/baru?induk=${p.id}`} onClick={onPick} className="ml-5 block py-1 pl-2 text-[11px] text-mute hover:text-white">+ Pekerjaan baru</Link>
                )}
              </div>
            );
          })}
          {cari && hasil.length === 0 && <div className="px-3 py-1.5 text-xs text-mute">Tidak ketemu.</div>}
          {!cari && hasil.length > 6 && (
            <button onClick={() => setSemua((v) => !v)} className="w-full px-3 py-1 text-left text-xs text-mute hover:text-white">
              {semua ? "Tampilkan lebih sedikit" : `Lihat ${hasil.length - 6} lainnya`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function AppNav({ groups, projects = [], wallet, footer }: { groups: NavGroup[]; projects?: NavProject[]; wallet?: React.ReactNode; footer: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const all = groups.flatMap((g) => g.items);
  const current = all.find((it) => isActive(path, it.href)) ?? (path.startsWith("/app/proyek/") ? { label: "Ruang kerja proyek" } : null);
  return (
    <>
      {/* Mobile: tombol menu */}
      <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-line/60 bg-ink/90 px-4 py-2.5 backdrop-blur lg:hidden">
        <Link href="/app"><Logo /></Link>
        <span className="ml-auto truncate text-sm text-mute">{current ? current.label : ""}</span>
        <button onClick={() => setOpen((v) => !v)} className="rounded-lg border border-line px-3 py-1.5 text-sm" aria-expanded={open}>
          {open ? "Tutup" : "☰ Menu"}
        </button>
      </div>
      {open && (
        <div className="max-h-[calc(100vh-52px)] overflow-y-auto border-b border-line/60 bg-ink px-3 py-4 lg:hidden">
          {wallet && <div className="mb-4">{wallet}</div>}
          <Items groups={groups} path={path} onPick={() => setOpen(false)} />
          <div className="mt-4 border-t border-line/60 pt-4"><Projects projects={projects} path={path} onPick={() => setOpen(false)} /></div>
          <div className="mt-5 border-t border-line/60 pt-4">{footer}</div>
        </div>
      )}
      {/* Desktop: sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto border-r border-line/60 px-3 py-5 lg:flex">
        <Link href="/" className="mb-5 flex px-3"><Logo /></Link>
        <Items groups={groups} path={path} />
        <div className="mt-4 border-t border-line/60 pt-4"><Projects projects={projects} path={path} /></div>
        <div className="mt-auto space-y-3 pt-4">
          {wallet}
          <div className="border-t border-line/60 pt-3">{footer}</div>
        </div>
      </aside>
    </>
  );
}
