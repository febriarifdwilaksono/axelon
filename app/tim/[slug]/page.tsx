import Link from "next/link";
import { notFound } from "next/navigation";
import { TEAMS_AKTIF } from "@/lib/teams";
import { PLATFORM_INFO } from "@/lib/platform-info";
import { PlatformCover } from "@/components/platform-cover";
import { TutorialVideo, YT_ID } from "@/components/tutorial-video";
import { VideoPopupButton } from "@/components/video-popup";

export function generateStaticParams() {
  return TEAMS_AKTIF.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = TEAMS_AKTIF.find((x) => x.slug === slug);
  if (!t) return {};
  const info = PLATFORM_INFO[slug];
  return {
    title: `${t.name}: Tim AI`,
    description: info?.janji ?? t.tagline,
    alternates: { canonical: `https://axelon.online/tim/${slug}` },
  };
}

export default async function PlatformDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = TEAMS_AKTIF.find((x) => x.slug === slug);
  if (!t) notFound();
  const info = PLATFORM_INFO[slug];
  const agen = Array.from(new Map(t.steps.map((s) => [s.agent, s])).values());
  const mulai = `/app/proyek/baru?tim=${t.slug}`;

  return (
    <div>
      <section className="glow">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-12 pt-10 md:grid-cols-2">
          <div>
            <Link href="/tim" className="text-sm text-mute hover:text-white">← Semua platform</Link>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-xs text-mute">
              {t.emoji} Tim AI {t.name} · {agen.length} agen + 1 direktur
            </div>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight md:text-5xl">{info?.judul ?? t.name}</h1>
            <p className="mt-4 text-lg text-mute">{info?.janji ?? t.tagline}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={mulai} className="btn-primary px-6 py-3 text-base">Mulai bikin sekarang</Link>
              {slug === "ebook" && <VideoPopupButton ytId={YT_ID} className="btn-ghost px-6 py-3 text-base" />}
            </div>
            <p className="mt-3 text-xs text-mute">Dipakai lewat Claude milikmu · semua hasil tersimpan di papan proyek</p>
          </div>
          <PlatformCover team={t} className="shadow-2xl" />
        </div>
      </section>

      {info && (
        <section className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="text-2xl font-bold md:text-3xl">Yang kamu dapat</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {info.hasil.map((h) => (
              <div key={h.nama} className="card p-5">
                <div className="text-2xl">{h.ikon}</div>
                <div className="mt-3 font-semibold">{h.nama}</div>
                <p className="mt-1 text-sm text-mute">{h.ket}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-2xl font-bold md:text-3xl">Kenalan dengan timnya</h2>
        <p className="mt-2 text-mute">Kamu cukup ngobrol dengan direkturnya. Dia yang membagi tugas ke agen dan memeriksa hasilnya.</p>
        <div className="card mt-6 flex items-center gap-4 border-brand/50 p-5">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-brand/20 text-3xl">{t.director.emoji}</span>
          <div>
            <div className="text-lg font-bold">{t.director.name}</div>
            <div className="text-sm text-mute">{t.director.role} · memimpin, menjaga urutan, dan cek kualitas</div>
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {agen.map((s) => (
            <div key={s.agent} className="card p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/5 text-2xl">{s.emoji}</span>
                <div>
                  <div className="font-semibold">{s.agent}</div>
                  <div className="text-xs text-mute">{t.steps.filter((x) => x.agent === s.agent).map((x) => x.title).join(" · ")}</div>
                </div>
              </div>
              {info?.peran[s.agent] && <p className="mt-3 text-sm text-mute">{info.peran[s.agent]}</p>}
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-2xl font-bold md:text-3xl">Alur kerjanya, tahap demi tahap</h2>
        <p className="mt-2 text-mute">Di tiap tahap kamu lihat hasilnya dulu, lalu bilang &quot;lanjut&quot; atau &quot;revisi&quot;.</p>
        <ol className="mt-6 space-y-3">
          {t.steps.map((s, i) => (
            <li key={s.key} className="card flex gap-4 p-4">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-sm font-bold">{i + 1}</div>
              <div>
                <div className="font-semibold">{s.emoji} {s.title} <span className="font-normal text-mute">· {s.agent}</span></div>
                <p className="mt-1 text-sm text-mute">Hasil: {info?.tahap?.[s.key] ?? s.output}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {info && (
        <section className="mx-auto grid max-w-6xl gap-4 px-4 py-14 md:grid-cols-2">
          <div className="card p-6">
            <h3 className="text-lg font-bold">✅ Cocok untuk</h3>
            <ul className="mt-3 space-y-2 text-sm text-mute">{info.cocok.map((c) => <li key={c}>• {c}</li>)}</ul>
          </div>
          <div className="card p-6">
            <h3 className="text-lg font-bold">✋ Kurang cocok untuk</h3>
            <ul className="mt-3 space-y-2 text-sm text-mute">{info.bukan.map((c) => <li key={c}>• {c}</li>)}</ul>
          </div>
        </section>
      )}

      {slug === "ebook" && (
        <section id="tutorial" className="mx-auto max-w-4xl scroll-mt-20 px-4 py-14">
          <h2 className="text-2xl font-bold md:text-3xl">Cara pakainya, 2 menit</h2>
          <p className="mt-2 text-mute">Dari menyambungkan Axelon ke Claude sampai file PDF jadi.</p>
          <TutorialVideo className="mt-6" />
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-2xl font-bold md:text-3xl">Mulai dalam 3 langkah</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ["1", "Daftar gratis", "Cukup email dan password di axelon.online."],
            ["2", "Sambungkan ke Claude", "Salin link konektor dari menu Sambung, tempel di Claude, klik Izinkan."],
            ["3", `Ngobrol dengan ${t.director.name}`, info ? `Contoh: "${info.contoh}".` : "Ceritakan kebutuhanmu."],
          ].map(([n, a, b]) => (
            <div key={n} className="card p-5">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-brand font-bold">{n}</div>
              <div className="mt-4 font-semibold">{a}</div>
              <p className="mt-1 text-sm text-mute">{b}</p>
            </div>
          ))}
        </div>
      </section>

      {info && (
        <section className="mx-auto max-w-3xl px-4 py-14">
          <h2 className="text-2xl font-bold md:text-3xl">Pertanyaan yang sering muncul</h2>
          <div className="mt-6 space-y-3">
            {info.faq.map(([q, a]) => (
              <details key={q} className="card group p-5">
                <summary className="cursor-pointer list-none font-semibold">{q}<span className="float-right text-mute group-open:rotate-45">+</span></summary>
                <p className="mt-3 text-sm text-mute">{a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="card flex flex-col items-center gap-4 p-10 text-center">
          <h2 className="text-2xl font-bold md:text-3xl">Siap bikin {t.name.toLowerCase()} pertamamu?</h2>
          <p className="text-mute">Daftar gratis, sambungkan ke Claude, dan biarkan {t.director.name} memimpin timnya.</p>
          <Link href={mulai} className="btn-primary px-6 py-3 text-base">Mulai sekarang</Link>
        </div>
      </section>
    </div>
  );
}
