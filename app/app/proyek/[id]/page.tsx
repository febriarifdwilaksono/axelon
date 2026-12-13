import { FolderTree } from "@/components/folder-tree";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser, userPlan } from "@/lib/session";
import { bolehTim } from "@/lib/plans";
import { TEAMS_AKTIF } from "@/lib/teams";
import { agenProyek, detailAgen, tahapAktif } from "@/lib/proyek-agen";
import { PilihAgen, PilihModul } from "@/components/pilih-agen";
import { getProject, listPekerjaan, listProyekUtama } from "@/lib/projects";
import { getTeam } from "@/lib/teams";
import { CopyButton } from "@/components/copy-button";
import { chapters, getDoc, listDocs } from "@/lib/docs";
import { anggaranDariOutline, cekBab } from "@/lib/naskah-cek";
import { agentThumb } from "@/lib/agent-photo";
import { agentSlug } from "@/lib/skills";
import { KATEGORI_PROYEK, KOLOM, MODUL, alatTim, kb, listTugas, modulAktif, tautanPublik, ukuranAsli } from "@/lib/workspace";
import { Kanban } from "@/components/kanban";
import { StudioProyek } from "@/components/studio-proyek";
import { saldo } from "@/lib/koin";
import { publikJob, riwayatJob, setelanHarga, tabelHarga } from "@/lib/studio/server";
import { BASE_URL } from "@/lib/auth";

export const metadata = { title: "Ruang kerja proyek" };
export const dynamic = "force-dynamic";

const TABS = [
  { key: "ringkasan", label: "Ringkasan", ikon: "🏠" },
  { key: "pekerjaan", label: "Pekerjaan", ikon: "📂" },
  { key: "tugas", label: "Tugas", ikon: "✅" },
  { key: "agen", label: "Agen", ikon: "🧑‍💼" },
  { key: "studio", label: "Studio AI", ikon: "🪄" },
  { key: "hasil", label: "Hasil AI", ikon: "✨" },
  { key: "avatar", label: "Suara & Avatar", ikon: "🎙️" },
  { key: "alat", label: "Alat", ikon: "🧰" },
  { key: "drive", label: "Drive", ikon: "🗂️" },
  { key: "landing", label: "Landing", ikon: "🌐" },
  { key: "atur", label: "Pengaturan", ikon: "⚙️" },
] as const;
type TabKey = (typeof TABS)[number]["key"];

const tgl = (d: Date | string) => new Date(d).toLocaleString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short" });
const tglSaja = (d: Date | string) => new Date(d).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium" });
const isoTgl = (d: Date | string | null | undefined) => (d ? new Date(new Date(d).getTime() + 7 * 3_600_000).toISOString().slice(0, 10) : "");
const dokUrl = (id: number, path: string, lihat = false) => `/api/proyek/${id}/dok?path=${encodeURIComponent(path)}${lihat ? "&lihat=1" : ""}`;

function Panel({ id, tab, ikon, judul, sub, jumlah, sembunyi, children }: { id: number; tab: TabKey; ikon: string; judul: string; sub: string; jumlah?: number | string; sembunyi?: boolean; children: React.ReactNode }) {
  if (sembunyi) return null; // fitur dimatikan di Pengaturan proyek
  return (
    <Link href={`/app/proyek/${id}?tab=${tab}`} className="card group flex min-h-52 flex-col overflow-hidden transition hover:-translate-y-0.5 hover:border-brand">
      <div className="flex items-center gap-3 border-b border-line/60 px-4 py-3">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand to-brand-2/80 text-base">{ikon}</span>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-bold">{judul}</div>
          <div className="truncate text-[11px] text-mute">{sub}</div>
        </div>
        {jumlah !== undefined && <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px]">{jumlah}</span>}
      </div>
      <div className="flex flex-1 flex-col p-4 text-sm">{children}</div>
      <div className="border-t border-line/40 px-4 py-2 text-right text-[11px] text-mute group-hover:text-white">Buka →</div>
    </Link>
  );
}

function Kosong({ teks, aksi }: { teks: string; aksi?: string }) {
  return (
    <div className="m-auto text-center text-xs text-mute">
      <div>{teks}</div>
      {aksi && <div className="mt-1.5 text-violet-300">{aksi}</div>}
    </div>
  );
}

/** Perintah siap salin untuk dikirim ke Claude/ChatGPT. */
function Perintah({ teks, kecil = false }: { teks: string; kecil?: boolean }) {
  const claude = `https://claude.ai/new?q=${encodeURIComponent(teks)}`;
  const gpt = `https://chatgpt.com/?q=${encodeURIComponent(`@Axelon ${teks}`)}`;
  return (
    <div className={`flex flex-wrap items-center gap-2 ${kecil ? "mt-2" : "mt-3"}`}>
      <code className="max-w-full rounded-lg bg-ink px-3 py-2 text-xs text-lime">{teks}</code>
      <CopyButton text={teks} />
      <a href={claude} target="_blank" rel="noopener noreferrer" className="btn-primary px-3 py-1.5 text-xs">Buka di Claude ↗</a>
      <a href={gpt} target="_blank" rel="noopener noreferrer" className="btn-ghost px-3 py-1.5 text-xs">ChatGPT ↗</a>
    </div>
  );
}

export default async function RuangKerja({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string>> }) {
  const user = await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const p = await getProject(user.id, Number(id) || -1);
  if (!p) notFound();
  const t = getTeam(p.team);
  if (!t) notFound();
  const pid = Number(p.id);
  const st = p.setelan ?? {};
  const modul = modulAktif(st);
  // Proyek utama bisa berisi banyak pekerjaan; pekerjaan menunjuk proyek induknya (satu tingkat).
  const indukId = p.induk_id ? Number(p.induk_id) : null;
  const [induk, kerja, utama] = await Promise.all([
    indukId ? getProject(user.id, indukId) : null,
    indukId ? Promise.resolve([]) : listPekerjaan(user.id, Number(p.id)),
    listProyekUtama(user.id, 200),
  ]);
  const tabs = TABS.filter((x) => x.key === "ringkasan" || x.key === "atur" || (x.key === "pekerjaan" ? !indukId : modul.has(x.key)));
  const tab: TabKey = (tabs.find((x) => x.key === sp.tab)?.key ?? "ringkasan") as TabKey;

  const [docs, bab, tugas, publik, agenP, plan] = await Promise.all([listDocs(pid), chapters(pid), listTugas(pid), tautanPublik(pid), agenProyek(pid, t), userPlan(user)]);
  const on = tahapAktif(t, agenP);
  const daftarAgen = detailAgen(t, agenP);
  const namaAgen = new Map(daftarAgen.map((a) => [a.slug, a]));
  const tBuka = tab === "tugas" && sp.t ? tugas.find((x) => x.id === Number(sp.t)) : undefined;
  const budget = anggaranDariOutline(await getDoc(pid, "outline/outline.md"));
  const cek = bab.map((c) => cekBab(c.path, c.content, budget.get(c.path)));
  const done = p.status === "selesai";
  const total = on.filter(Boolean).length; // tahap yang agennya dipilih
  const tahapSelesai = done ? total : on.filter((v, i) => v && i < p.step).length;
  const tugasSelesai = tugas.filter((x) => x.kolom === "selesai").length;
  // Progres = tahap agen yang selesai + tugas manual yang dicentang.
  const progres = Math.round(((tahapSelesai + tugasSelesai) / Math.max(1, total + tugas.length)) * 100);
  const prompt = done ? `Tampilkan hasil proyek Axelon #${pid}` : `Lanjutkan proyek Axelon #${pid}`;

  const adaCover = docs.some((d) => d.path === "cover.jpg");
  const gambar = docs.filter((d) => d.path === "cover.jpg" || /^media\/[a-z0-9-]+\.(jpg|png|webp)$/.test(d.path) || /^unggahan\/[\w-]+\.(jpg|png|webp)$/.test(d.path));
  const gambarAI = gambar.filter((d) => !d.path.startsWith("unggahan/"));
  const videos = docs.filter((d) => /^(video|media)\/[\w-]+\.mp4$/.test(d.path));
  const suara = docs.filter((d) => /^audio\/[\w-]+\.(mp3|wav)$/.test(d.path));
  const landing = docs.filter((d) => /^landing\/[\w-]+\.html?$/.test(d.path));
  const kodeVideo = Array.from(new Set(docs.map((d) => d.path.match(/^konten\/(TT\d{2,3})\//)?.[1]).filter(Boolean))) as string[];
  const fileDrive = docs.filter((d) => d.path !== "cover.jpg" && !/^(media|video|audio)\//.test(d.path));
  const totalUkuran = docs.reduce((a, d) => a + ukuranAsli(d.path, d.size), 0);
  const agen = daftarAgen.filter((a) => !a.direktur || a.tamu);
  const alat = alatTim(t.slug);
  const tiktok = t.slug === "tiktok";
  const hasilCount = gambarAI.length + videos.length + suara.length + (bab.length ? 1 : 0);
  const halAktif = landing.find((l) => l.path === sp.hal)?.path ?? landing[0]?.path ?? "";
  const landingHtml = tab === "landing" && halAktif ? await getDoc(pid, halAktif) : null;
  const studio = tab === "studio" ? await Promise.all([tabelHarga(), setelanHarga(), saldo(user.id), riwayatJob(user.id, 60, pid)]) : null;
  const status = done ? "Selesai" : p.status === "review" ? "Menunggu persetujuan kamu" : `Tahap ${tahapSelesai + 1} dari ${total}`;
  const due = p.due_date ? new Date(p.due_date) : null;
  const sisaHari = due ? Math.ceil((due.getTime() - Date.now()) / 86_400_000) : null;

  return (
    <div className="min-w-0">
      {/* Kepala ruang kerja */}
      <header className="relative overflow-hidden border-b border-line/60">
        <div className="glow pointer-events-none absolute inset-0" />
        <div className="blob pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-brand-2/10 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 pb-4 pt-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs text-mute">
            <Link href="/app/proyek" className="hover:text-white">Proyek</Link>
            <span>/</span>
            {induk ? (
              <>
                <Link href={`/app/proyek/${induk.id}?tab=pekerjaan`} className="truncate hover:text-white">📁 {induk.title}</Link>
                <span>/</span>
                <span className="truncate">Pekerjaan</span>
              </>
            ) : (
              <span className="truncate">✦ Ruang kerja{kerja.length ? ` · ${kerja.length} pekerjaan` : ""}</span>
            )}
          </div>
          <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="flex items-center gap-3 text-2xl font-extrabold md:text-3xl">
                {st.logo && <img src={dokUrl(pid, st.logo)} alt="Logo" className="h-10 w-10 rounded-xl bg-white object-contain" />}
                <span className="grad-text" style={st.warna1 ? { backgroundImage: `linear-gradient(90deg, ${st.warna1}, ${st.warna2 ?? st.warna1})` } : undefined}>{st.logo ? "" : `${t.emoji} `}{p.title}</span>
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-mute">{p.tujuan || `Semua yang dibutuhkan tim ${t.name}: tugas, agen, hasil AI, file, dan alat dalam satu tempat.`}</p>
            </div>
            <span className={`shrink-0 rounded-full px-3 py-1 text-xs ${done ? "bg-lime/15 text-lime" : p.status === "review" ? "bg-orange-400/15 text-orange-300" : "bg-brand/20 text-violet-200"}`}>{status}</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-mute">
            <span><b className="text-white">Tim</b> {t.name} · dipimpin {t.director.name}</span>
            <span><b className="text-white">Dibuat</b> {tgl(p.created_at)}</span>
            <span><b className="text-white">Diperbarui</b> {tgl(p.updated_at)}</span>
            <span>#{pid}</span>
          </div>
          {/* Tab */}
          <nav className="-mx-4 mt-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:px-0 [scrollbar-width:none]" aria-label="Bagian ruang kerja">
            {tabs.map((x) => (
              <Link
                key={x.key}
                href={x.key === "ringkasan" ? `/app/proyek/${pid}` : `/app/proyek/${pid}?tab=${x.key}`}
                aria-current={tab === x.key ? "page" : undefined}
                className={`shrink-0 rounded-xl px-3 py-1.5 text-sm transition ${tab === x.key ? "bg-white text-ink font-semibold" : "text-mute hover:bg-white/5 hover:text-white"}`}
              >
                {x.ikon} {x.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8">
        {/* Langkah berikutnya: selalu terlihat */}
        <div className={`card flex flex-wrap items-center gap-3 p-4 ${sp.baru ? "border-brand" : ""}`}>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold">{done ? "Proyek selesai 🎉 Minta tampilkan hasilnya kapan saja:" : sp.baru ? "Proyek dibuat. Lanjutkan di Claude atau ChatGPT:" : p.status === "review" ? `${t.director.name} menunggu persetujuan kamu untuk "${t.steps[p.step]?.title}"` : `Berikutnya: ${t.steps[p.step]?.emoji} ${t.steps[p.step]?.title} oleh ${t.steps[p.step]?.agent}`}</div>
            <Perintah teks={prompt} kecil />
          </div>
        </div>

        {tab === "ringkasan" && (
          <>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {/* Proyek */}
              <div className="card flex min-h-52 flex-col overflow-hidden">
                <div className="flex items-center gap-3 border-b border-line/60 px-4 py-3">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand to-brand-2/80">📌</span>
                  <div><div className="text-sm font-bold">Proyek</div><div className="text-[11px] text-mute">Ringkasan & progres</div></div>
                </div>
                <div className="flex-1 space-y-3 p-4 text-sm">
                  <p className="line-clamp-3 text-mute">{p.brief}</p>
                  <div>
                    <div className="flex justify-between text-xs"><span className="text-mute">Progres</span><b>{progres}%</b></div>
                    <div className="mt-1 h-2 rounded-full bg-white/10"><div className="h-2 rounded-full bg-gradient-to-r from-brand to-brand-2" style={{ width: `${progres}%` }} /></div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-xl border border-line/60 p-2"><div className="text-[10px] uppercase text-mute">Tahap</div><b>{tahapSelesai}/{total}</b></div>
                    <div className="rounded-xl border border-line/60 p-2"><div className="text-[10px] uppercase text-mute">Tugas</div><b>{tugasSelesai}/{tugas.length}</b></div>
                    <div className="rounded-xl border border-line/60 p-2"><div className="text-[10px] uppercase text-mute">Tenggat</div><b className={sisaHari !== null && sisaHari < 0 && !done ? "text-red-300" : ""}>{due ? tglSaja(due) : "—"}</b></div>
                    <div className="rounded-xl border border-line/60 p-2"><div className="text-[10px] uppercase text-mute">File</div><b>{docs.length}</b></div>
                  </div>
                </div>
              </div>

              <Panel id={pid} tab="pekerjaan" sembunyi={!!indukId} ikon="📂" judul="Pekerjaan" sub="Ebook, konten, dll di proyek ini" jumlah={kerja.length + 1}>
                {kerja.length ? (
                  <ul className="space-y-1.5 text-xs">
                    {kerja.slice(0, 4).map((k) => (
                      <li key={k.id} className="flex items-center gap-2">
                        <span>{getTeam(k.team)?.emoji ?? "📁"}</span>
                        <span className={`min-w-0 flex-1 truncate ${k.status === "selesai" ? "text-mute line-through" : ""}`}>{k.title}</span>
                      </li>
                    ))}
                    {kerja.length > 4 && <li className="text-mute">+{kerja.length - 4} lainnya</li>}
                  </ul>
                ) : (
                  <Kosong teks="Baru satu pekerjaan." aksi="+ Tambah ebook, konten, dll" />
                )}
              </Panel>

              <Panel id={pid} tab="tugas" sembunyi={!modul.has("tugas")} ikon="✅" judul="Tugas" sub="Tahap agen & tugas kamu" jumlah={`${tahapSelesai + tugasSelesai}/${total + tugas.length}`}>
                <ul className="space-y-1.5 text-xs">
                  {(() => { const aktif = t.steps.filter((_, i) => on[i]); const k = Math.max(0, Math.min(aktif.findIndex((x) => t.steps.indexOf(x) >= p.step) - 1, aktif.length - 4)); return aktif.slice(k, k + 4); })().map((s) => {
                    const i = t.steps.indexOf(s);
                    const st = done || i < p.step ? "done" : i === p.step ? "active" : "todo";
                    return (
                      <li key={s.key} className="flex items-center gap-2">
                        <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] ${st === "done" ? "bg-lime/20 text-lime" : st === "active" ? "bg-brand text-white" : "bg-white/10 text-mute"}`}>{st === "done" ? "✓" : i + 1}</span>
                        <span className={`truncate ${st === "done" ? "text-mute line-through" : ""}`}>{s.title}</span>
                      </li>
                    );
                  })}
                  {tugas.filter((x) => x.kolom !== "selesai").slice(0, 2).map((x) => (
                    <li key={x.id} className="flex items-center gap-2"><span className="grid h-5 w-5 shrink-0 place-items-center rounded border border-line text-[10px]" /> <span className="truncate">{x.title}</span></li>
                  ))}
                </ul>
              </Panel>

              <Panel id={pid} tab="agen" sembunyi={!modul.has("agen")} ikon="🧑‍💼" judul="Agen" sub={`Tim dipimpin ${t.director.name}`} jumlah={agen.length + 1}>
                <div className="flex flex-wrap gap-2">
                  {[{ nama: t.director.name, emoji: t.director.emoji, tim: t }, ...agen].slice(0, 8).map((a) => {
                    const foto = agentThumb(a.tim.slug, a.nama);
                    return foto ? <img key={a.nama} src={foto} alt={a.nama} title={a.nama} className="h-10 w-10 rounded-full border-2 border-line object-cover" /> : <span key={a.nama} title={a.nama} className="grid h-10 w-10 place-items-center rounded-full border-2 border-line bg-white/5">{a.emoji}</span>;
                  })}
                </div>
                <div className="mt-3 text-xs text-mute">Sedang bertugas: <b className="text-white">{done ? "semua selesai" : `${t.steps[p.step]?.agent} (${t.steps[p.step]?.title})`}</b></div>
              </Panel>

              <Panel id={pid} tab="studio" sembunyi={!modul.has("studio")} ikon="🪄" judul="Studio AI" sub="Generate gambar, video, suara">
                <div className="space-y-2 text-xs text-mute">
                  <div className="flex gap-1.5">{["🖼️ Gambar", "🎬 Video", "🎵 Suara"].map((x) => <span key={x} className="rounded-full border border-line px-2 py-0.5">{x}</span>)}</div>
                  <p>Pilih model, atur rasio & durasi, lihat harga sebelum generate. Hasilnya langsung masuk proyek ini.</p>
                </div>
              </Panel>

              <Panel id={pid} tab="hasil" sembunyi={!modul.has("hasil")} ikon="✨" judul="Hasil AI" sub="Gambar, video, suara, ebook" jumlah={hasilCount}>
                {gambarAI.length + videos.length > 0 ? (
                  <div className="grid grid-cols-3 gap-1.5">
                    {gambarAI.slice(0, 6).map((g) => <img key={g.path} src={dokUrl(pid, g.path)} alt="" loading="lazy" className="aspect-square w-full rounded-md object-cover" />)}
                    {gambarAI.length === 0 && <div className="col-span-3 text-xs text-mute">🎞️ {videos.length} video siap ditonton</div>}
                  </div>
                ) : bab.length ? (
                  <div className="text-xs text-mute">📘 {bab.length} bab naskah siap dirakit jadi PDF, EPUB, dan DOCX.</div>
                ) : (
                  <Kosong teks="Belum ada hasil AI." aksi="Agen akan mengisinya saat bekerja" />
                )}
              </Panel>

              <Panel id={pid} tab="avatar" sembunyi={!modul.has("avatar")} ikon="🎙️" judul="Suara & Avatar" sub="Voice over & video wajah" jumlah={suara.length}>
                {suara.length ? <div className="text-xs text-mute">🎧 {suara.length} voice over siap diputar.</div> : <Kosong teks="Belum ada voice over." aksi={tiktok ? "Minta Rendra membuatkan suara" : "Tersedia di platform video"} />}
              </Panel>

              <Panel id={pid} tab="alat" sembunyi={!modul.has("alat")} ikon="🧰" judul="Alat" sub="Modul aktif untuk tim ini" jumlah={alat.length}>
                <div className="flex flex-wrap gap-1.5">
                  {alat.slice(0, 7).map((a) => <span key={a.nama} className="rounded-full border border-line px-2 py-0.5 text-[11px] text-mute">{a.nama}</span>)}
                </div>
              </Panel>

              <Panel id={pid} tab="drive" sembunyi={!modul.has("drive")} ikon="🗂️" judul="Drive" sub="Dokumen & file proyek" jumlah={docs.length}>
                {fileDrive.length ? (
                  <ul className="space-y-1 text-xs text-mute">
                    {fileDrive.slice(0, 5).map((d) => <li key={d.path} className="truncate">📄 {d.path}</li>)}
                    <li className="pt-1 text-[11px]">Total {kb(totalUkuran)}</li>
                  </ul>
                ) : (
                  <Kosong teks="Belum ada file." aksi="Unggah brief, foto, atau data produk" />
                )}
              </Panel>

              <Panel id={pid} tab="landing" sembunyi={!modul.has("landing")} ikon="🌐" judul="Landing" sub="Halaman jualan proyek" jumlah={landing.length}>
                {landing.length ? <div className="text-xs text-mute">🌐 {landing.length} halaman siap dilihat.</div> : <Kosong teks="Belum ada landing page." aksi="Minta agen membuatkannya" />}
              </Panel>
            </div>

            <div className="mt-4 text-right"><Link href={`/app/proyek/${pid}?tab=atur`} className="text-xs text-mute hover:text-white">⚙️ Pengaturan proyek: brand, tenggat, logo, fitur →</Link></div>
          </>
        )}

        {tab === "pekerjaan" && (
          <section className="mt-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Pekerjaan di proyek ini</h2>
                <p className="text-xs text-mute">Satu proyek bisa berisi banyak pekerjaan (ebook, konten TikTok, dan lainnya). Masing-masing punya tim agen, tugas, dan file sendiri, jadi tidak tercampur.</p>
              </div>
              <Link href={`/app/proyek/baru?induk=${pid}`} className="btn-primary px-4 py-2 text-sm">+ Pekerjaan baru</Link>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <Link href={`/app/proyek/${pid}?tab=tugas`} className="card block p-4 transition hover:border-brand">
                <div className="flex items-center justify-between gap-2"><b className="truncate">{t.emoji} {t.name} (pekerjaan pertama)</b><span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[11px]">{status}</span></div>
                <div className="mt-2 h-1.5 rounded-full bg-white/10"><div className="h-1.5 rounded-full bg-gradient-to-r from-brand to-brand-2" style={{ width: `${progres}%` }} /></div>
                <div className="mt-1.5 text-[11px] text-mute">Dikerjakan langsung di proyek ini · {progres}%</div>
              </Link>
              {kerja.map((k) => {
                const kt = getTeam(k.team);
                const selesai = k.status === "selesai";
                const pr = kt ? Math.round(((selesai ? kt.steps.length : k.step) / kt.steps.length) * 100) : 0;
                return (
                  <Link key={k.id} href={`/app/proyek/${k.id}`} className="card block p-4 transition hover:border-brand">
                    <div className="flex items-center justify-between gap-2">
                      <b className="truncate">{kt?.emoji ?? "📁"} {k.title}</b>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] ${selesai ? "bg-lime/15 text-lime" : k.status === "review" ? "bg-orange-400/15 text-orange-300" : "bg-brand/20 text-violet-200"}`}>{selesai ? "Selesai" : k.status === "review" ? "Menunggu persetujuan" : `Tahap ${k.step + 1}`}</span>
                    </div>
                    <div className="mt-2 h-1.5 rounded-full bg-white/10"><div className="h-1.5 rounded-full bg-gradient-to-r from-brand to-brand-2" style={{ width: `${pr}%` }} /></div>
                    <div className="mt-1.5 text-[11px] text-mute">{kt?.name ?? k.team} · #{k.id} · diperbarui {tglSaja(k.updated_at)}</div>
                  </Link>
                );
              })}
            </div>
            {kerja.length === 0 && (
              <p className="mt-4 text-xs text-mute">Belum ada pekerjaan lain. Tambah dengan tombol di atas, atau pindahkan proyek yang sudah ada ke sini lewat tab Pengaturan proyek tersebut.</p>
            )}
            <div className="card mt-5 p-4 text-sm">
              <b>Dari Claude atau ChatGPT</b>
              <p className="mt-1 text-xs text-mute">Sebut nama proyeknya, mis. &quot;buat ebook baru di proyek {p.title}&quot;. Agen akan memasukkannya ke sini, bukan membuat proyek baru.</p>
              <Perintah teks={`Buat pekerjaan baru di proyek Axelon #${pid} (${p.title})`} kecil />
            </div>
          </section>
        )}

        {tab === "tugas" && (
          <div className="mt-5">
            {tBuka && (
              <div className="card mb-5 border-brand/60 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="text-xs uppercase tracking-wider text-mute">Detail tugas #{tBuka.id}</div>
                  <Link href={`/app/proyek/${pid}?tab=tugas`} scroll={false} className="text-sm text-mute hover:text-white" aria-label="Tutup detail">✕ Tutup</Link>
                </div>
                <div className="mt-3 grid gap-5 lg:grid-cols-[1fr_18rem]">
                  <div className="min-w-0">
                    {tBuka.hasil && docs.some((d) => d.path === tBuka.hasil) && (
                      <div className="mb-4">
                        {tBuka.jenis === "video" ? <video src={dokUrl(pid, tBuka.hasil, true)} controls preload="metadata" className="max-h-96 rounded-lg bg-black" /> : tBuka.jenis === "suara" ? <audio src={dokUrl(pid, tBuka.hasil)} controls className="w-full" /> : <img src={dokUrl(pid, tBuka.hasil)} alt="" className="max-h-96 rounded-lg" />}
                        <a href={dokUrl(pid, tBuka.hasil)} download className="mt-2 inline-block text-xs text-lime hover:underline">⬇ Unduh {tBuka.hasil.split("/").pop()}</a>
                      </div>
                    )}
                    <form action={`/api/proyek/${pid}/tugas`} method="post" className="space-y-3">
                      <input type="hidden" name="aksi" value="ubah" />
                      <input type="hidden" name="tid" value={tBuka.id} />
                      <input name="judul" defaultValue={tBuka.title} maxLength={200} required aria-label="Judul tugas" className="input font-semibold" />
                      <textarea name="catatan" defaultValue={tBuka.catatan ?? ""} maxLength={2000} rows={3} placeholder="Catatan: revisi yang diminta, tautan, dsb." aria-label="Catatan" className="input" />
                      <label className="block"><span className="label">Dikerjakan oleh</span>
                        <select name="agen" defaultValue={tBuka.agen ?? ""} className="input py-1.5 text-sm">
                          <option value="">🙋 Kamu sendiri</option>
                          {daftarAgen.map((a) => <option key={a.slug} value={a.slug}>{a.emoji} {a.nama} · {a.direktur ? "Direktur" : a.peran}{a.tamu ? ` (${a.tim.name})` : ""}</option>)}
                        </select>
                      </label>
                      <button className="btn-primary px-3 py-1.5 text-xs">Simpan</button>
                    </form>
                  </div>
                  <div className="space-y-3 text-sm">
                    <form action={`/api/proyek/${pid}/tugas`} method="post" className="flex items-center gap-2">
                      <input type="hidden" name="aksi" value="pindah" />
                      <input type="hidden" name="tetap" value="1" />
                      <input type="hidden" name="tid" value={tBuka.id} />
                      <select name="kolom" defaultValue={tBuka.kolom} aria-label="Kolom" className="input py-1.5 text-xs">
                        {KOLOM.map((k) => <option key={k.key} value={k.key}>{k.ikon} {k.label}</option>)}
                      </select>
                      <button className="btn-ghost px-3 py-1.5 text-xs">Pindah</button>
                    </form>
                    <dl className="space-y-1.5 text-xs">
                      {tBuka.agen && <div className="flex justify-between"><dt className="text-mute">Agen</dt><dd>{namaAgen.get(tBuka.agen)?.nama ?? tBuka.agen}{namaAgen.has(tBuka.agen) ? "" : " (sudah dicopot)"}</dd></div>}
                      <div className="flex justify-between"><dt className="text-mute">Jenis</dt><dd>{tBuka.jenis === "manual" ? "Tugas kamu" : `Hasil AI (${tBuka.jenis})`}</dd></div>
                      {tBuka.biaya ? <div className="flex justify-between"><dt className="text-mute">Biaya</dt><dd className="text-lime">🪙 {tBuka.biaya.toLocaleString("id-ID")}</dd></div> : null}
                      {tBuka.hasil && <div className="flex justify-between gap-2"><dt className="text-mute">File</dt><dd className="truncate">{tBuka.hasil}</dd></div>}
                      <div className="flex justify-between"><dt className="text-mute">Dibuat</dt><dd>{tgl(tBuka.created_at)}</dd></div>
                      <div className="flex justify-between"><dt className="text-mute">Diubah</dt><dd>{tgl(tBuka.updated_at)}</dd></div>
                    </dl>
                    <form action={`/api/proyek/${pid}/tugas`} method="post">
                      <input type="hidden" name="aksi" value="hapus" />
                      <input type="hidden" name="tid" value={tBuka.id} />
                      <button className="text-xs text-mute hover:text-red-300">Hapus tugas{tBuka.hasil ? " (file hasil tetap ada di Drive)" : ""}</button>
                    </form>
                  </div>
                </div>
              </div>
            )}
            <Kanban pid={pid} kolom={KOLOM.map((k) => ({ ...k }))} awal={tugas.map((x) => ({ id: x.id, title: x.title, kolom: x.kolom, jenis: x.jenis, hasil: x.hasil, biaya: x.biaya, catatan: x.catatan, agen: x.agen }))} agen={daftarAgen.map((a) => ({ slug: a.slug, nama: a.nama, emoji: a.emoji, foto: agentThumb(a.tim.slug, a.nama) }))} />
            <p className="mt-2 text-xs text-mute">Gambar, video, dan suara buatan agen otomatis masuk kolom &quot;Perlu dicek&quot;. Agen juga bisa menambah dan memindah tugas lewat Claude atau ChatGPT.</p>

            <section className="mt-8">
              <h2 className="font-bold">Tahap agen</h2>
              <p className="text-xs text-mute">Dikerjakan berurutan oleh tim {t.name}. Kamu menyetujui tiap tahap di Claude atau ChatGPT.</p>
              <ol className="relative mt-4 space-y-4 border-l border-line pl-6">
                {t.steps.map((s, i) => {
                  const out = p.outputs[s.key];
                  const state = !on[i] && !out ? "skip" : done || i < p.step ? "done" : i === p.step ? "active" : "todo";
                  return (
                    <li key={s.key} className="relative">
                      <span className={`absolute -left-[37px] grid h-7 w-7 place-items-center rounded-full border text-xs ${state === "done" ? "border-lime/50 bg-lime/15 text-lime" : state === "active" ? "border-brand bg-brand text-white" : "border-line bg-ink text-mute"}`}>
                        {state === "done" ? "✓" : state === "skip" ? "⤼" : i + 1}
                      </span>
                      <div className={`card p-5 ${state === "active" ? "border-brand/60" : ""} ${state === "todo" ? "opacity-60" : ""} ${state === "skip" ? "border-dashed opacity-45" : ""}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="font-semibold">{s.emoji} {s.title}</div>
                            <div className="text-xs text-mute">oleh {s.agent} · hasil: {s.output}</div>
                          </div>
                          {out && <CopyButton text={out} label="Salin hasil" />}
                        </div>
                        {out ? (
                          <details open={state === "active" || i === p.step - 1} className="mt-3">
                            <summary className="cursor-pointer text-xs text-mute">Lihat hasil</summary>
                            <div className="mt-2 max-h-[28rem] overflow-auto whitespace-pre-wrap rounded-xl bg-ink/70 p-4 text-sm leading-relaxed">{out}</div>
                          </details>
                        ) : (
                          <p className="mt-2 text-xs text-mute">{state === "skip" ? `Dilewati: ${s.agent} tidak dipilih untuk proyek ini. Centang lagi di tab Agen kalau mau dipakai.` : state === "active" ? "Sedang menunggu dikerjakan di Claude atau ChatGPT." : "Belum dimulai."}</p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          </div>
        )}

        {tab === "agen" && (
          <section className="mt-5">
            {sp.ok === "agen" && <div className="card mb-4 border-lime/40 p-3 text-sm text-lime">Tim agen proyek tersimpan.</div>}
            <div className="card flex flex-wrap items-center gap-4 p-5">
              {(() => { const f = agentThumb(t.slug, t.director.name); return f ? <img src={f} alt={t.director.name} className="h-16 w-16 rounded-full border-2 border-brand object-cover" /> : <span className="grid h-16 w-16 place-items-center rounded-full border-2 border-brand text-3xl">{t.director.emoji}</span>; })()}
              <div className="min-w-0 flex-1">
                <div className="text-xs uppercase tracking-wider text-mute">Direktur</div>
                <div className="text-lg font-bold">{t.director.emoji} {t.director.name}</div>
                <div className="text-sm text-mute">{t.director.role}. Membagi tugas, menjaga urutan, memeriksa mutu, dan melapor ke kamu.</div>
              </div>
              <span className="rounded-full border border-line px-3 py-1 text-xs text-mute">{agen.length + 1} agen di proyek ini</span>
              <Link href="/app/karyawan" className="btn-primary px-3 py-1.5 text-xs">+ Rekrut agen</Link>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {agen.map((a) => {
                const foto = agentThumb(a.tim.slug, a.nama);
                const idx = t.steps.map((s, i) => (agentSlug(s.agent) === a.slug ? i : -1)).filter((i) => i >= 0);
                const aktif = !done && idx.includes(p.step);
                const selesai = idx.filter((i) => done || i < p.step).length;
                const kartu = tugas.filter((x) => x.agen === a.slug && x.kolom !== "selesai").length;
                return (
                  <Link key={a.slug} href={`/app/agen/${a.tim.slug}/${a.slug}`} className={`card block p-4 transition hover:border-brand ${aktif ? "border-brand" : ""}`}>
                    <div className="flex items-center gap-3">
                      {foto ? <img src={foto} alt={a.nama} className="h-12 w-12 rounded-full object-cover" /> : <span className="grid h-12 w-12 place-items-center rounded-full bg-white/5 text-2xl">{a.emoji}</span>}
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold">{a.nama}</div>
                        <div className="truncate text-xs text-mute">{a.peran}</div>
                      </div>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] ${a.tamu ? "bg-cyan-400/15 text-cyan-200" : aktif ? "bg-brand/25 text-violet-200" : idx.length && selesai === idx.length ? "bg-lime/15 text-lime" : "bg-white/10 text-mute"}`}>
                        {a.tamu ? `🔗 ${a.tim.name}` : aktif ? "Bertugas" : idx.length && selesai === idx.length ? "Selesai" : "Menunggu"}
                      </span>
                    </div>
                    {kartu > 0 && <div className="mt-2 text-[11px] text-mute">📝 {kartu} tugas di papan</div>}
                  </Link>
                );
              })}
            </div>
            <p className="mt-4 text-xs text-mute">Mau tanya langsung ke satu agen? Kirim ke Claude: <span className="text-white">&quot;Panggil {agen[0]?.nama ?? t.director.name} untuk proyek Axelon #{pid}, aku mau revisi …&quot;</span></p>

            <details className="card mt-6 p-5" open={sp.atur === "agen"}>
              <summary className="cursor-pointer font-bold">⚙️ Atur agen proyek</summary>
              <p className="mt-1 text-xs text-mute">Centang agen yang ikut di proyek ini. Agen dari platform lain hanya ditautkan (agen dan skill-nya tetap satu), jadi tidak ada agen dobel. Tahap agen tim yang tidak dicentang akan dilewati.</p>
              <form action={`/api/proyek/${pid}/agen`} method="post" className="mt-4 space-y-4">
                <input type="hidden" name="aksi" value="atur" />
                <PilihAgen team={t} terpilih={agenP} kunci={new Set(TEAMS_AKTIF.filter((x) => !bolehTim(plan, x.slug, x.free)).map((x) => x.slug))} />
                <button className="btn-primary">Simpan tim agen</button>
              </form>
            </details>
          </section>
        )}

        {tab === "studio" && studio && (
          <section className="mt-5">
            <StudioProyek
              pid={pid}
              tabel={studio[0]}
              setelan={(({ infoKurs: _k, ...s }) => (void _k, s))(studio[1])}
              koinAwal={studio[2]}
              jobsAwal={studio[3].map((j) => JSON.parse(JSON.stringify(publikJob(j))))}
            />
          </section>
        )}

        {tab === "hasil" && (
          <section className="mt-5 space-y-6">
            {bab.length > 0 && (
              <div className="card flex flex-wrap items-center gap-4 p-5">
                {adaCover && <img src={dokUrl(pid, "cover.jpg")} alt="Cover" className="w-24 rounded-lg" />}
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">📘 Ebook ({bab.length} bab)</div>
                  <div className="text-xs text-mute">Dirakit otomatis dengan tata letak rapi.</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(["pdf", "epub", "docx"] as const).map((f) => <a key={f} href={`/api/proyek/${pid}/ebook?format=${f}`} className={`${f === "pdf" ? "btn-primary" : "btn-ghost"} px-3 py-1.5 text-xs`}>⬇ {f.toUpperCase()}</a>)}
                </div>
              </div>
            )}
            {kodeVideo.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {kodeVideo.map((k) => <a key={k} href={`/api/proyek/${pid}/paket?kode=${k}`} className="btn-primary px-3 py-1.5 text-xs">⬇ Paket unggah {k} (ZIP)</a>)}
              </div>
            )}
            {videos.length > 0 && (
              <div>
                <h2 className="font-bold">🎞️ Video</h2>
                <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
                  {videos.map((v) => (
                    <div key={v.path} className="min-w-0">
                      <video src={dokUrl(pid, v.path, true)} controls preload="metadata" className="w-full rounded-lg bg-black" />
                      <a href={dokUrl(pid, v.path)} className="mt-1 block truncate text-xs text-lime hover:underline">⬇ {v.path.split("/").pop()}</a>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {gambarAI.length > 0 && (
              <div>
                <h2 className="font-bold">🖼️ Gambar</h2>
                <div className="mt-3 grid grid-cols-3 gap-2 md:grid-cols-6">
                  {gambarAI.map((m) => (
                    <a key={m.path} href={dokUrl(pid, m.path)} target="_blank" className="min-w-0">
                      <img src={dokUrl(pid, m.path)} alt={m.path} loading="lazy" className={`${tiktok ? "aspect-[9/16]" : "aspect-[3/4]"} w-full rounded-md object-cover`} />
                      <span className="mt-0.5 block truncate text-[10px] text-mute">{m.path.split("/").pop()}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
            {suara.length > 0 && <p className="text-sm text-mute">🎧 {suara.length} voice over ada di tab <Link href={`/app/proyek/${pid}?tab=avatar`} className="text-violet-300">Suara & Avatar</Link>.</p>}
            {hasilCount === 0 && (
              <div className="card p-8 text-center">
                <div className="text-3xl">✨</div>
                <p className="mt-2 font-semibold">Belum ada hasil AI</p>
                <p className="mt-1 text-sm text-mute">Gambar, video, suara, dan ebook buatan agen muncul di sini otomatis.</p>
              </div>
            )}
            {tiktok && (videos.length > 0 || gambarAI.length > 0) && <p className="text-xs text-mute">Axelon tidak memposting ke TikTok. Kamu yang upload; pilih suara dari Commercial Music Library dan beri label konten AI bila memakai gambar/klip AI.</p>}
          </section>
        )}

        {tab === "avatar" && (
          <section className="mt-5 grid gap-4 lg:grid-cols-2">
            <div className="card p-5">
              <h2 className="font-bold">🎙️ Voice over</h2>
              {suara.length ? (
                <div className="mt-3 space-y-3">
                  {suara.map((a) => (
                    <div key={a.path} className="min-w-0">
                      <div className="truncate text-xs text-mute">{a.path.split("/").pop()}</div>
                      <audio src={dokUrl(pid, a.path)} controls preload="none" className="mt-1 w-full" />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-mute">Belum ada voice over di proyek ini.</p>
              )}
              {tiktok ? (
                <>
                  <p className="mt-4 text-sm text-mute">Kamu yang pilih suaranya: premium (paling natural), standar (hemat), rekam sendiri, atau tanpa suara. Harga dihitung per 100 huruf naskah dan ditanyakan dulu sebelum dibuat.</p>
                  <Perintah teks={`Buatkan voice over untuk proyek Axelon #${pid}`} />
                </>
              ) : (
                <p className="mt-4 text-sm text-mute">Voice over tersedia di platform <Link href="/app/proyek/baru?tim=tiktok" className="text-violet-300">Konten TikTok</Link>.</p>
              )}
            </div>
            <div className="card relative overflow-hidden p-5">
              <span className="absolute right-4 top-4 rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-mute">Segera</span>
              <h2 className="font-bold">🎭 Video avatar</h2>
              <p className="mt-2 text-sm text-mute">Unggah video wajah singkat dan contoh suara, tulis naskah, lalu dapat video bicara dengan gerak bibir yang pas. Sedang kami siapkan dengan mesin sendiri supaya harganya tetap ramah.</p>
              <ul className="mt-3 space-y-1 text-xs text-mute">
                <li>• Wajah & suara hanya milik kamu sendiri (wajib persetujuan pemilik wajah)</li>
                <li>• Hasil MP4 9:16 atau 16:9, langsung masuk Hasil AI</li>
                <li>• Dibayar koin per detik video</li>
              </ul>
            </div>
          </section>
        )}

        {tab === "alat" && (
          <section className="mt-5">
            <p className="text-sm text-mute">Alat yang bisa dipakai agen tim {t.name} di proyek ini. Semua jalan otomatis lewat konektor Axelon di Claude atau ChatGPT; yang berbayar selalu ditanyakan dulu.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {alat.map((a) => (
                <div key={a.nama} className="card p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-semibold">{a.nama}</div>
                    <span className="rounded-full bg-lime/15 px-2 py-0.5 text-[10px] text-lime">Aktif</span>
                  </div>
                  <div className="mt-1 text-xs text-mute">{a.desc}</div>
                  <div className="mt-3 flex items-center justify-between text-[11px]">
                    <code className="text-mute/70">{a.tool}</code>
                    <span className="text-mute">{a.biaya}</span>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-mute">Belum tersambung? <Link href="/app/sambung" className="text-violet-300">Pasang konektor Axelon</Link> sekali, berlaku untuk semua proyek.</p>
          </section>
        )}

        {tab === "drive" && (
          <section className="mt-5 grid gap-6 lg:grid-cols-[1fr_18rem]">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold">🗂️ File proyek <span className="text-sm font-normal text-mute">({docs.length} file · {kb(totalUkuran)})</span></h2>
                <Link href="/app/drive" className="text-xs text-mute hover:text-white">Drive semua proyek →</Link>
              </div>
              {fileDrive.length ? (
                <div className="mt-3"><FolderTree id={pid} docs={fileDrive} /></div>
              ) : (
                <div className="card mt-3 p-6 text-center text-sm text-mute">Belum ada file. Dokumen kerja agen dan unggahan kamu akan muncul di sini.</div>
              )}
              {cek.length > 0 && (
                <div className="mt-4 overflow-x-auto">
                  <div className="mb-2 text-xs font-semibold text-mute">Cek naskah</div>
                  <table className="w-full text-xs">
                    <tbody>
                      {cek.map((c) => (
                        <tr key={c.path} className="border-t border-line/50">
                          <td className="py-1.5 pr-2"><span className={`rounded px-1.5 py-0.5 ${c.status === "OK" ? "bg-lime/15 text-lime" : c.status === "WARN" ? "bg-orange-400/15 text-orange-300" : "bg-red-400/15 text-red-300"}`}>{c.status}</span></td>
                          <td className="py-1.5 pr-2">{c.judul || c.path}</td>
                          <td className="py-1.5 pr-2 text-mute">{c.kata}{c.target ? `/${c.target}` : ""} kata</td>
                          <td className="py-1.5 text-mute">{c.catatan.join(" ")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <aside className="space-y-3 lg:sticky lg:top-4 lg:self-start">
              <form action={`/api/proyek/${pid}/unggah`} method="post" encType="multipart/form-data" className="card p-4">
                <div className="font-semibold">⬆ Unggah file</div>
                <p className="mt-1 text-xs text-mute">Brief, data produk, atau foto. Agen bisa membacanya di Claude. Teks (TXT, MD, CSV, JSON) maks 200 KB, foto (JPG, PNG, WEBP) maks 3 MB.</p>
                <input type="file" name="file" required accept=".txt,.md,.csv,.json,.jpg,.jpeg,.png,.webp" className="mt-3 block w-full text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-white" />
                <button className="btn-primary mt-3 w-full py-2 text-xs">Unggah</button>
                {sp.ok && <p className="mt-2 text-xs text-lime">Tersimpan di folder unggahan/.</p>}
                {sp.galat && <p className="mt-2 text-xs text-red-300">{{ kosong: "Pilih file dulu.", jenis: "Jenis file belum didukung.", besar: "File terlalu besar.", nama: "Nama file tidak valid." }[sp.galat] ?? "Gagal mengunggah."}</p>}
              </form>
              {docs.some((d) => d.path.startsWith("unggahan/")) && (
                <div className="card p-4">
                  <div className="text-xs font-semibold text-mute">Unggahan kamu</div>
                  <ul className="mt-2 space-y-1">
                    {docs.filter((d) => d.path.startsWith("unggahan/")).map((d) => (
                      <li key={d.path} className="flex items-center gap-2 text-xs">
                        <a href={dokUrl(pid, d.path)} target="_blank" className="min-w-0 flex-1 truncate text-mute hover:text-white">{d.path.slice(9)}</a>
                        <form action={`/api/proyek/${pid}/unggah`} method="post">
                          <input type="hidden" name="aksi" value="hapus" />
                          <input type="hidden" name="path" value={d.path} />
                          <button aria-label={`Hapus ${d.path}`} className="text-mute hover:text-red-300">✕</button>
                        </form>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </section>
        )}

        {tab === "landing" && (
          <section className="mt-5">
            {landing.length && landingHtml !== null ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  {landing.map((l) => (
                    <Link key={l.path} href={`/app/proyek/${pid}?tab=landing&hal=${encodeURIComponent(l.path)}`} className={`rounded-lg border px-3 py-1 text-xs ${halAktif === l.path ? "border-brand bg-brand/15" : "border-line text-mute"}`}>{l.path.slice(8)}</Link>
                  ))}
                  <a href={dokUrl(pid, halAktif)} className="ml-auto text-xs text-lime hover:underline">⬇ Unduh HTML</a>
                </div>
                <div className="card mt-3 flex flex-wrap items-center gap-3 p-3 text-sm">
                  {publik.get(halAktif) ? (
                    <>
                      <span className="rounded-full bg-lime/15 px-2 py-0.5 text-[11px] text-lime">Publik</span>
                      <code className="min-w-0 flex-1 truncate text-xs text-lime">{BASE_URL}/p/{publik.get(halAktif)}</code>
                      <CopyButton text={`${BASE_URL}/p/${publik.get(halAktif)}`} />
                      <a href={`/p/${publik.get(halAktif)}`} target="_blank" className="btn-ghost px-3 py-1.5 text-xs">Buka ↗</a>
                      <form action={`/api/proyek/${pid}/publik`} method="post"><input type="hidden" name="path" value={halAktif} /><input type="hidden" name="aksi" value="tarik" /><button className="text-xs text-mute hover:text-red-300">Tarik</button></form>
                    </>
                  ) : (
                    <>
                      <span className="min-w-0 flex-1 text-xs text-mute">Halaman ini baru bisa kamu lihat sendiri. Publikasikan untuk dapat tautan yang bisa dibagikan ke siapa saja.</span>
                      <form action={`/api/proyek/${pid}/publik`} method="post"><input type="hidden" name="path" value={halAktif} /><button className="btn-primary px-3 py-1.5 text-xs">🌐 Publikasikan</button></form>
                    </>
                  )}
                </div>
                {/* Pratinjau aman: tanpa skrip, tanpa akses ke halaman Axelon */}
                <iframe title="Pratinjau landing page" srcDoc={landingHtml} sandbox="" className="mt-3 h-[70vh] w-full rounded-xl border border-line bg-white" />
              </>
            ) : (
              <div className="card p-8 text-center">
                <div className="text-3xl">🌐</div>
                <p className="mt-2 font-semibold">Belum ada landing page</p>
                <p className="mx-auto mt-1 max-w-lg text-sm text-mute">Minta agen membuat halaman jualan satu file HTML dari riset dan hasil proyek ini. Pratinjaunya langsung tampil di sini dan bisa diunduh.</p>
                <div className="flex justify-center"><Perintah teks={`Buatkan landing page untuk proyek Axelon #${pid}, simpan sebagai landing/index.html`} /></div>
              </div>
            )}
          </section>
        )}

        {tab === "atur" && (
          <section className="mt-5 grid gap-5 lg:grid-cols-[1fr_18rem]">
            <form action={`/api/proyek/${pid}/atur`} method="post" encType="multipart/form-data" className="card space-y-4 p-5">
              <h2 className="font-bold">Pengaturan proyek</h2>
              <p className="-mt-3 text-xs text-mute">Warna, logo, dan tujuan di sini ikut dibaca agen, jadi hasilnya langsung sesuai brand.</p>
              {sp.ok && <p className="text-sm text-lime">Tersimpan.</p>}
              {sp.galat && <p className="text-sm text-red-300">{sp.galat === "logo-besar" ? "Logo maksimal 1 MB." : "Logo harus JPG, PNG, atau WEBP."} Pengaturan lain tetap tersimpan.</p>}
              <div className="grid gap-3 md:grid-cols-[2fr_1fr]">
                <label className="block"><span className="label">Judul</span><input name="judul" defaultValue={p.title} maxLength={120} className="input" /></label>
                <label className="block"><span className="label">Tenggat</span><input type="date" name="tenggat" defaultValue={isoTgl(p.due_date)} className="input" /></label>
              </div>
              <label className="block"><span className="label">Tujuan singkat</span><input name="tujuan" defaultValue={p.tujuan ?? ""} maxLength={600} placeholder="mis. 30 video TikTok untuk promo Lebaran, target 10 ribu views per video" className="input" /></label>
              <div className="grid gap-3 md:grid-cols-2">
                <label className="block"><span className="label">Kategori</span>
                  <select name="kategori" defaultValue={st.kategori ?? ""} className="input"><option value="">Pilih kategori</option>{KATEGORI_PROYEK.map((k) => <option key={k}>{k}</option>)}</select>
                </label>
                <label className="block"><span className="label">Website / toko</span><input name="website" type="url" defaultValue={st.website ?? ""} placeholder="https://" maxLength={200} className="input" /></label>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <label className="block"><span className="label">Warna utama</span><input type="color" name="warna1" defaultValue={st.warna1 ?? "#7c5cff"} className="h-10 w-full cursor-pointer rounded-xl border border-line bg-ink p-1" /></label>
                <label className="block"><span className="label">Warna kedua</span><input type="color" name="warna2" defaultValue={st.warna2 ?? "#22d3ee"} className="h-10 w-full cursor-pointer rounded-xl border border-line bg-ink p-1" /></label>
              </div>
              <div>
                <span className="label">Logo (JPG, PNG, WEBP, maks 1 MB)</span>
                <div className="flex flex-wrap items-center gap-3">
                  {st.logo && <img src={dokUrl(pid, st.logo)} alt="Logo" className="h-14 w-14 rounded-xl bg-white object-contain" />}
                  <input type="file" name="logo" accept=".jpg,.jpeg,.png,.webp" className="block text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-white" />
                  {st.logo && <label className="flex items-center gap-1.5 text-xs text-mute"><input type="checkbox" name="hapus_logo" /> Hapus logo</label>}
                </div>
              </div>
              <div className="border-t border-line/60 pt-4">
                <span className="label">Fitur ruang kerja</span>
                <p className="mb-2 text-xs text-mute">Tab yang dimatikan disembunyikan dari ruang kerja proyek ini. Isinya tidak dihapus.</p>
                <PilihModul opsi={MODUL} aktif={modul} />
              </div>
              <button className="btn-primary">Simpan pengaturan</button>
            </form>
            <aside className="space-y-3">
              <div className="card p-4">
                <div className="text-xs font-semibold text-mute">Pratinjau brand</div>
                <div className="mt-2 h-16 rounded-xl" style={{ backgroundImage: `linear-gradient(90deg, ${st.warna1 ?? "#7c5cff"}, ${st.warna2 ?? "#22d3ee"})` }} />
                <div className="mt-2 text-xs text-mute">{st.warna1 ? `${st.warna1} · ${st.warna2 ?? st.warna1}` : "Belum diatur, masih warna bawaan."}</div>
              </div>
              <details className="card p-4 text-sm">
                <summary className="cursor-pointer font-semibold">Brief proyek</summary>
                <div className="mt-2 whitespace-pre-wrap text-xs text-mute">{p.brief}</div>
              </details>
              <form action={`/api/proyek/${pid}/pindah`} method="post" className="card space-y-2 p-4">
                <div className="text-xs font-semibold text-mute">{indukId ? "Pekerjaan ini ada di proyek" : "Masukkan ke proyek lain"}</div>
                {kerja.length ? (
                  <p className="text-xs text-mute">Proyek ini berisi {kerja.length} pekerjaan, jadi tetap jadi proyek utama.</p>
                ) : (
                  <>
                    <select name="induk" defaultValue={indukId ? String(indukId) : ""} className="input text-sm">
                      <option value="">Jadi proyek sendiri</option>
                      {utama.filter((x) => Number(x.id) !== pid).map((x) => <option key={x.id} value={String(x.id)}>📁 {x.title}</option>)}
                    </select>
                    <p className="text-[11px] text-mute">Dipindah sebagai pekerjaan. Tugas, agen, dan file ikut, tidak tercampur.</p>
                    {sp.pindah && <p className="text-[11px] text-red-300">{decodeURIComponent(sp.pindah)}</p>}
                    <button className="btn-ghost px-3 py-1.5 text-xs">Pindahkan</button>
                  </>
                )}
              </form>
              <form action="/api/proyek/hapus" method="post" className="card p-4">
                <input type="hidden" name="id" value={pid} />
                <div className="text-xs text-mute">Menghapus proyek ikut menghapus semua file dan tugasnya.{kerja.length ? " Pekerjaan di dalamnya tidak ikut terhapus, jadi proyek sendiri." : ""}</div>
                <button className="mt-2 text-xs text-red-300 hover:underline">Hapus proyek</button>
              </form>
            </aside>
          </section>
        )}
      </div>
    </div>
  );
}
