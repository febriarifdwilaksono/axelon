import { PlatformCover } from "@/components/platform-cover";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { getProject } from "@/lib/projects";
import { getTeam } from "@/lib/teams";
import { CopyButton } from "@/components/copy-button";
import { chapters, getDoc, listDocs } from "@/lib/docs";
import { anggaranDariOutline, cekBab } from "@/lib/naskah-cek";

export const metadata = { title: "Papan proyek" };
export const dynamic = "force-dynamic";

export default async function ProyekDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string>> }) {
  const user = await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const p = await getProject(user.id, Number(id) || -1);
  if (!p) notFound();
  const t = getTeam(p.team);
  if (!t) notFound();
  const done = p.status === "selesai";
  const docs = await listDocs(p.id);
  const bab = await chapters(p.id);
  const budget = anggaranDariOutline(await getDoc(p.id, "outline/outline.md"));
  const cek = bab.map((c) => cekBab(c.path, c.content, budget.get(c.path)));
  const adaCover = docs.some((d) => d.path === "cover.jpg");
  const prompt = done ? `Tampilkan hasil proyek Axelon #${p.id}` : `Lanjutkan proyek Axelon #${p.id}`;
  const claudeUrl = `https://claude.ai/new?q=${encodeURIComponent(prompt)}`;
  const chatgptUrl = `https://chatgpt.com/?q=${encodeURIComponent(`@Axelon ${t.slug === "tiktok" ? "TikTok" : "Ebook"} ` + prompt)}`;
  const tiktok = t.slug === "tiktok";
  const media = docs.filter((d) => /^media\/[a-z0-9-]+\.jpg$/.test(d.path));
  const videos = docs.filter((d) => /^(video|media)\/[\w-]+\.mp4$/.test(d.path));
  const suara = docs.filter((d) => /^audio\/[\w-]+\.mp3$/.test(d.path));
  const kodeVideo = Array.from(new Set(docs.map((d) => d.path.match(/^konten\/(TT\d{2,3})\//)?.[1]).filter(Boolean))) as string[];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 lg:px-8">
      <Link href="/app/proyek" className="text-sm text-mute hover:text-white">← Semua proyek</Link>
      <PlatformCover team={t} className="mt-3" />
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t.emoji} {p.title}</h1>
          <p className="text-sm text-mute">#{p.id} · Tim {t.name}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs ${done ? "bg-lime/15 text-lime" : p.status === "review" ? "bg-orange-400/15 text-orange-300" : "bg-brand/20 text-violet-200"}`}>
          {done ? "Selesai" : p.status === "review" ? "Menunggu persetujuan kamu" : `Tahap ${p.step + 1} dari ${t.steps.length}`}
        </span>
      </div>

      <div className={`card mt-6 p-5 ${sp.baru ? "border-brand" : ""}`}>
        <div className="font-semibold">{done ? "Proyek selesai 🎉" : sp.baru ? "Proyek dibuat. Sekarang kerjakan di Claude atau ChatGPT:" : "Kerjakan di Claude atau ChatGPT"}</div>
        <p className="mt-1 text-sm text-mute">
          {done ? "Semua hasil ada di bawah. Kamu juga bisa minta Claude atau ChatGPT menampilkannya lagi." : "Pastikan konektor Axelon sudah terpasang di Claude atau ChatGPT, lalu kirim kalimat ini. Agen akan mengerjakan tahap yang aktif."}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <code className="rounded-lg bg-ink px-3 py-2 text-sm text-lime">{prompt}</code>
          <CopyButton text={prompt} />
          <a href={claudeUrl} target="_blank" rel="noopener noreferrer" className="btn-primary text-xs">Buka di Claude ↗</a>
          <a href={chatgptUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost text-xs">Buka di ChatGPT ↗</a>
        </div>
      </div>

      {tiktok && (videos.length > 0 || media.length > 0 || suara.length > 0 || kodeVideo.length > 0) && (
        <section className="card mt-6 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-semibold">🎬 Video & visual TikTok</div>
            <div className="flex flex-wrap gap-2">
              {kodeVideo.map((k) => <a key={k} href={`/api/proyek/${p.id}/paket?kode=${k}`} className="btn-primary px-3 py-1.5 text-xs">⬇ Paket unggah {k} (ZIP)</a>)}
            </div>
          </div>
          {videos.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
              {videos.map((v) => (
                <div key={v.path} className="min-w-0">
                  <video src={`/api/proyek/${p.id}/dok?path=${encodeURIComponent(v.path)}&lihat=1`} controls preload="metadata" className="w-full rounded-lg bg-black" />
                  <a href={`/api/proyek/${p.id}/dok?path=${encodeURIComponent(v.path)}`} className="mt-1 block truncate text-xs text-lime hover:underline">⬇ {v.path.split("/").pop()}</a>
                </div>
              ))}
            </div>
          )}
          {suara.length > 0 && (
            <div className="mt-4 grid gap-2 md:grid-cols-2">
              {suara.map((a) => (
                <div key={a.path} className="min-w-0">
                  <div className="truncate text-xs text-mute">🎙️ Voice over {a.path.split("/").pop()}</div>
                  <audio src={`/api/proyek/${p.id}/dok?path=${encodeURIComponent(a.path)}`} controls preload="none" className="mt-1 w-full" />
                </div>
              ))}
            </div>
          )}
          {media.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-2 md:grid-cols-6">
              {media.map((m) => (
                <a key={m.path} href={`/api/proyek/${p.id}/dok?path=${encodeURIComponent(m.path)}`} target="_blank" className="min-w-0">
                  <img src={`/api/proyek/${p.id}/dok?path=${encodeURIComponent(m.path)}`} alt={m.path} loading="lazy" className="aspect-[9/16] w-full rounded-md object-cover" />
                  <span className="mt-0.5 block truncate text-[10px] text-mute">{m.path.split("/").pop()}</span>
                </a>
              ))}
            </div>
          )}
          <p className="mt-3 text-xs text-mute">Axelon tidak memposting ke TikTok. Kamu yang upload; pilih suara dari Commercial Music Library dan beri label konten AI bila memakai gambar/klip AI.</p>
        </section>
      )}

      {docs.length > 0 && (
        <section className="card mt-6 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-semibold">📁 Folder proyek</div>
            {bab.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {(["pdf", "epub", "docx"] as const).map((f) => (
                  <a key={f} href={`/api/proyek/${p.id}/ebook?format=${f}`} className={`${f === "pdf" ? "btn-primary" : "btn-ghost"} px-3 py-1.5 text-xs`}>⬇ {f.toUpperCase()}</a>
                ))}
              </div>
            )}
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-[1fr_auto]">
            <ul className="space-y-1 text-sm">
              {docs.filter((d) => d.path !== "cover.jpg" && !/^(media|video|audio)\//.test(d.path)).map((d) => (
                <li key={d.path}>
                  <a href={`/api/proyek/${p.id}/dok?path=${encodeURIComponent(d.path)}`} target="_blank" className="text-mute hover:text-white">📄 {d.path}</a>
                  <span className="ml-2 text-xs text-mute/60">{Math.round(d.size / 100) / 10}k</span>
                  {/^(final|kursus)\/[a-z0-9._-]+\.md$/i.test(d.path) && !/listing|laporan|gaya/.test(d.path) && (
                    <a href={`/api/proyek/${p.id}/ebook?format=pdf&dok=${encodeURIComponent(d.path)}`} className="ml-2 text-xs text-lime hover:underline">PDF</a>
                  )}
                </li>
              ))}
            </ul>
            {adaCover && <img src={`/api/proyek/${p.id}/dok?path=cover.jpg`} alt="Cover" className="w-36 rounded-lg" />}
          </div>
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
        </section>
      )}

      <ol className="relative mt-8 space-y-4 border-l border-line pl-6">
        {t.steps.map((s, i) => {
          const out = p.outputs[s.key];
          const state = done || i < p.step ? "done" : i === p.step ? "active" : "todo";
          return (
            <li key={s.key} className="relative">
              <span
                className={`absolute -left-[37px] grid h-7 w-7 place-items-center rounded-full border text-xs ${
                  state === "done" ? "border-lime/50 bg-lime/15 text-lime" : state === "active" ? "border-brand bg-brand text-white" : "border-line bg-ink text-mute"
                }`}
              >
                {state === "done" ? "✓" : i + 1}
              </span>
              <div className={`card p-5 ${state === "active" ? "border-brand/60" : ""} ${state === "todo" ? "opacity-60" : ""}`}>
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
                  <p className="mt-2 text-xs text-mute">{state === "active" ? "Sedang menunggu dikerjakan di Claude atau ChatGPT." : "Belum dimulai."}</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <details className="mt-8 text-sm">
        <summary className="cursor-pointer text-mute">Brief proyek</summary>
        <div className="card mt-2 whitespace-pre-wrap p-4 text-mute">{p.brief}</div>
      </details>

      <form action="/api/proyek/hapus" method="post" className="mt-6">
        <input type="hidden" name="id" value={p.id} />
        <button className="text-xs text-mute hover:text-red-300">Hapus proyek</button>
      </form>
    </div>
  );
}
