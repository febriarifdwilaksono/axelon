import { PlatformCover } from "@/components/platform-cover";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { getProject } from "@/lib/projects";
import { getTeam } from "@/lib/teams";
import { CopyButton } from "@/components/copy-button";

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
  const prompt = done ? `Tampilkan hasil proyek Axelon #${p.id}` : `Lanjutkan proyek Axelon #${p.id}`;
  const claudeUrl = `https://claude.ai/new?q=${encodeURIComponent(prompt)}`;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 lg:px-8">
      <Link href="/app/proyek" className="text-sm text-mute hover:text-white">← Semua proyek</Link>
      <PlatformCover team={t} className="mt-3 h-44" />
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
        <div className="font-semibold">{done ? "Proyek selesai 🎉" : sp.baru ? "Proyek dibuat. Sekarang kerjakan di Claude:" : "Kerjakan di Claude"}</div>
        <p className="mt-1 text-sm text-mute">
          {done ? "Semua hasil ada di bawah. Kamu juga bisa minta Claude menampilkannya lagi." : "Pastikan konektor Axelon sudah terpasang di Claude, lalu kirim kalimat ini. Agen akan mengerjakan tahap yang aktif."}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <code className="rounded-lg bg-ink px-3 py-2 text-sm text-lime">{prompt}</code>
          <CopyButton text={prompt} />
          <a href={claudeUrl} target="_blank" rel="noopener noreferrer" className="btn-primary text-xs">Buka di Claude ↗</a>
        </div>
      </div>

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
                  <p className="mt-2 text-xs text-mute">{state === "active" ? "Sedang menunggu dikerjakan di Claude." : "Belum dimulai."}</p>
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
