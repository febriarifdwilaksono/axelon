import Link from "next/link";
import { requireUser } from "@/lib/session";
import { getTeam } from "@/lib/teams";
import { jenisFile, kb, semuaFile, ukuranAsli } from "@/lib/workspace";

export const metadata = { title: "Drive" };
export const dynamic = "force-dynamic";

const IKON = { gambar: "🖼️", video: "🎞️", audio: "🎧", html: "🌐", dok: "📄" } as const;
const FILTER = [
  { k: "", label: "Semua" },
  { k: "dok", label: "Dokumen" },
  { k: "gambar", label: "Gambar" },
  { k: "video", label: "Video" },
  { k: "audio", label: "Suara" },
] as const;

export default async function Drive({ searchParams }: { searchParams: Promise<{ q?: string; j?: string; w?: string; v?: string }> }) {
  const user = await requireUser();
  const { q = "", j = "", w = "", v = "" } = await searchParams;
  const hari = w === "1" || w === "7" || w === "30" ? Number(w) : 0;
  const kisi = v === "kisi" || (v !== "daftar" && j === "gambar");
  const semua = await semuaFile(user.id, q);
  const files = semua.filter((f) => (!j || jenisFile(f.path) === j || (j === "dok" && jenisFile(f.path) === "html")) && (!hari || Date.now() - new Date(f.updated_at).getTime() < hari * 86_400_000));
  const total = semua.reduce((a, f) => a + ukuranAsli(f.path, f.size), 0);
  const url = (id: number, path: string) => `/api/proyek/${id}/dok?path=${encodeURIComponent(path)}`;
  const qs = (x: Record<string, string>) => {
    const s = new URLSearchParams({ ...(q ? { q } : {}), ...(j ? { j } : {}), ...(w ? { w } : {}), ...(v ? { v } : {}), ...x });
    for (const [k, v] of [...s.entries()]) if (!v) s.delete(k);
    const t = s.toString();
    return t ? `/app/drive?${t}` : "/app/drive";
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">🗂️ Drive</h1>
          <p className="mt-1 text-sm text-mute">Semua dokumen, gambar, video, dan suara dari semua proyek kamu. {semua.length} file · {kb(total)}</p>
        </div>
        <form action="/app/drive" className="flex gap-2">
          {j && <input type="hidden" name="j" value={j} />}
          <input name="q" defaultValue={q} placeholder="Cari nama file atau proyek…" aria-label="Cari file" className="input w-64 py-2" />
          <button className="btn-ghost py-2">Cari</button>
        </form>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {FILTER.map((f) => (
          <Link key={f.k} href={qs({ j: f.k })} className={`rounded-full border px-3 py-1 text-xs ${j === f.k ? "border-brand bg-brand/15 text-white" : "border-line text-mute hover:text-white"}`}>{f.label}</Link>
        ))}
        <span className="mx-1 hidden h-5 w-px self-center bg-line sm:block" />
        {[["", "Kapan saja"], ["1", "Hari ini"], ["7", "7 hari"], ["30", "30 hari"]].map(([k, label]) => (
          <Link key={k} href={qs({ w: k })} className={`rounded-full border px-3 py-1 text-xs ${w === k || (!hari && !k) ? "border-brand-2/60 bg-brand-2/10 text-white" : "border-line text-mute hover:text-white"}`}>{label}</Link>
        ))}
        <span className="ml-auto flex overflow-hidden rounded-lg border border-line text-xs">
          <Link href={qs({ v: "daftar" })} className={`px-2.5 py-1 ${!kisi ? "bg-white/10 text-white" : "text-mute"}`} aria-label="Tampilan daftar">☰ Daftar</Link>
          <Link href={qs({ v: "kisi" })} className={`px-2.5 py-1 ${kisi ? "bg-white/10 text-white" : "text-mute"}`} aria-label="Tampilan kisi">▦ Kisi</Link>
        </span>
      </div>

      {files.length === 0 ? (
        <div className="card mt-6 p-8 text-center">
          <div className="text-3xl">🗂️</div>
          <p className="mt-2 font-semibold">{q || j || hari ? "Tidak ada file yang cocok" : "Drive masih kosong"}</p>
          <p className="mt-1 text-sm text-mute">{q || j || hari ? "Coba kata lain atau hapus filter." : "File kerja agen dan unggahan kamu di tiap proyek akan terkumpul di sini."}</p>
          {!q && !j && !hari && <Link href="/app/proyek/baru" className="btn-primary mt-4">Mulai proyek</Link>}
        </div>
      ) : kisi ? (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {files.map((f) => {
            const jenis = jenisFile(f.path);
            return (
              <a key={`${f.project_id}:${f.path}`} href={url(f.project_id, f.path)} target="_blank" className="card min-w-0 overflow-hidden transition hover:border-brand" title={f.path}>
                {jenis === "gambar" ? <img src={url(f.project_id, f.path)} alt="" loading="lazy" className="aspect-square w-full object-cover" /> : <div className="grid aspect-square w-full place-items-center bg-white/[0.03] text-4xl">{IKON[jenis]}</div>}
                <div className="p-2">
                  <div className="truncate text-xs">{f.path.split("/").pop()}</div>
                  <div className="truncate text-[10px] text-mute">{f.project_title}</div>
                </div>
              </a>
            );
          })}
        </div>
      ) : (
        <div className="mt-5 overflow-hidden rounded-2xl border border-line/60">
          <table className="w-full text-sm">
            <thead className="bg-white/[0.03] text-left text-xs text-mute">
              <tr>
                <th className="px-4 py-2 font-medium">Nama</th>
                <th className="hidden px-4 py-2 font-medium md:table-cell">Proyek</th>
                <th className="hidden px-4 py-2 font-medium sm:table-cell">Ukuran</th>
                <th className="hidden px-4 py-2 font-medium lg:table-cell">Diubah</th>
              </tr>
            </thead>
            <tbody>
              {files.map((f) => {
                const jenis = jenisFile(f.path);
                return (
                  <tr key={`${f.project_id}:${f.path}`} className="border-t border-line/50 hover:bg-white/[0.03]">
                    <td className="max-w-0 px-4 py-2">
                      <a href={url(f.project_id, f.path)} target="_blank" className="flex items-center gap-2 truncate hover:text-white" title={f.path}>
                        <span>{IKON[jenis]}</span><span className="truncate">{f.path}</span>
                      </a>
                      <Link href={`/app/proyek/${f.project_id}?tab=drive`} className="block truncate text-[11px] text-mute md:hidden">{f.project_title}</Link>
                    </td>
                    <td className="hidden max-w-0 px-4 py-2 md:table-cell">
                      <Link href={`/app/proyek/${f.project_id}?tab=drive`} className="block truncate text-mute hover:text-white">{getTeam(f.team)?.emoji} {f.project_title}</Link>
                    </td>
                    <td className="hidden whitespace-nowrap px-4 py-2 text-mute sm:table-cell">{kb(ukuranAsli(f.path, f.size))}</td>
                    <td className="hidden whitespace-nowrap px-4 py-2 text-mute lg:table-cell">{new Date(f.updated_at).toLocaleString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short" })}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {semua.length >= 300 && <div className="border-t border-line/50 px-4 py-2 text-xs text-mute">Menampilkan 300 file terbaru. Pakai pencarian untuk file lama.</div>}
        </div>
      )}
    </div>
  );
}
