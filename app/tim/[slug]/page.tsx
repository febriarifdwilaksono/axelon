import Link from "next/link";
import { notFound } from "next/navigation";
import { TEAMS_AKTIF } from "@/lib/teams";
import { PLATFORM_INFO } from "@/lib/platform-info";
import { PLANS, rupiah, minMonths, type PlanId } from "@/lib/plans";
import { getUser } from "@/lib/session";
import { UpgradeButton } from "@/components/upgrade-button";
import { PlatformCover } from "@/components/platform-cover";
import { VideoPopupButton } from "@/components/video-popup";
import { StickyBuyBar } from "@/components/sticky-buy-bar";
import { agentPhoto } from "@/lib/agent-photo";

// Video tutorial Ebook di YouTube (youtube-nocookie).
const YT_ID = "ZOaE7lYTr20";

export function generateStaticParams() {
  return TEAMS_AKTIF.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = TEAMS_AKTIF.find((x) => x.slug === slug);
  if (!t) return {};
  return {
    title: `${t.name}: Tim AI`,
    description: PLATFORM_INFO[slug]?.janji ?? t.tagline,
    alternates: { canonical: `https://axelon.online/tim/${slug}` },
    openGraph: { title: `Tim AI ${t.name} | Axelon`, description: PLATFORM_INFO[slug]?.janji ?? t.tagline, url: `https://axelon.online/tim/${slug}`, images: [{ url: `/platform/${slug}.jpg`, width: 1344, height: 756 }] },
  };
}

function Judul({ kecil, children, sub }: { kecil: string; children: React.ReactNode; sub?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <div className="text-xs font-semibold uppercase tracking-widest text-violet-300">{kecil}</div>
      <h2 className="mt-2 text-2xl font-extrabold md:text-4xl">{children}</h2>
      {sub && <p className="mt-3 text-mute">{sub}</p>}
    </div>
  );
}

export default async function PlatformDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = TEAMS_AKTIF.find((x) => x.slug === slug);
  if (!t) notFound();
  const info = PLATFORM_INFO[slug];
  const agen = Array.from(new Map(t.steps.map((s) => [s.agent, s])).values());
  const mulai = `/app/proyek/baru?tim=${t.slug}`;
  const paket = t.free ? PLANS.gratis : (PLANS[t.slug as PlanId] ?? PLANS.gratis);
  const bln = minMonths(paket);
  const user = await getUser().catch(() => null);
  const harga = paket.price ? `${rupiah(paket.price)}/bulan` : "Gratis";
  const pita = [`${t.emoji} Tim ${t.name}`, `${agen.length} agen + 1 direktur`, bln > 1 ? `${harga} · min. ${bln} bulan` : `Mulai ${harga}`, info?.pita ?? "PDF · EPUB · DOCX", "Jalan di Claude & ChatGPT", "Kamu setujui tiap tahap"];

  const url = `https://axelon.online/tim/${t.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product", name: `Tim AI ${t.name} Axelon`, description: info?.janji ?? t.tagline, image: `https://axelon.online/platform/${t.slug}.jpg`, url,
        brand: { "@type": "Brand", name: "Axelon" },
        offers: { "@type": "Offer", price: paket.price * bln, priceSpecification: { "@type": "UnitPriceSpecification", price: paket.price, priceCurrency: "IDR", unitText: "bulan" }, priceCurrency: "IDR", availability: "https://schema.org/InStock", url: `${url}#harga`, description: bln > 1 ? `${rupiah(paket.price)}/bulan, minimal ${bln} bulan` : undefined },
      },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Beranda", item: "https://axelon.online/" },
        { "@type": "ListItem", position: 2, name: "Platform AI", item: "https://axelon.online/tim" },
        { "@type": "ListItem", position: 3, name: t.name, item: url },
      ] },
      ...(info ? [{ "@type": "FAQPage", mainEntity: info.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }] : []),
    ],
  };

  return (
    <div className="pb-24 md:pb-0">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* Pita berjalan */}
      <div className="overflow-hidden border-b border-line bg-brand/10 py-2 text-xs text-violet-200">
        <div className="marquee flex w-max gap-8 whitespace-nowrap">
          {[...pita, ...pita, ...pita, ...pita].map((x, i) => <span key={i}>{x} <span className="ml-8 text-line">•</span></span>)}
        </div>
      </div>

      {/* Hero */}
      <section className="glow">
        <div className="mx-auto max-w-5xl px-4 pb-14 pt-8 text-center md:pt-12">
          <Link href="/tim" className="text-sm text-mute hover:text-white">← Semua platform</Link>
          <PlatformCover team={t} className="mx-auto mt-5 max-w-xl shadow-2xl" />
          <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-xs text-mute">{t.emoji} Tim AI {t.name}</div>
          <h1 className="mx-auto mt-4 max-w-4xl text-3xl font-extrabold leading-tight md:text-6xl">
            {info?.h1 ? <>{info.h1[0]}<span className="grad-text">{info.h1[1]}</span>{info.h1[2]}</> : t.name}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-mute md:text-lg">{info?.janji ?? t.tagline}</p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a href="#harga" className="btn-primary cta-glow w-full px-7 py-3.5 text-base sm:w-auto">Lihat harga, mulai {harga} →</a>
            {slug === "ebook" && <VideoPopupButton ytId={YT_ID} className="btn-ghost w-full px-6 py-3.5 text-base sm:w-auto" />}
          </div>
          <div className="mt-7 flex items-center justify-center gap-3">
            <div className="flex -space-x-2">
              {[{ n: t.director.name, e: t.director.emoji }, ...agen.map((a) => ({ n: a.agent, e: a.emoji }))].map((x) => {
                const f = agentPhoto(t.slug, x.n);
                return f ? <img key={x.n} src={f} alt={x.n} className="h-9 w-9 rounded-full border-2 border-ink object-cover" />
                  : <span key={x.n} className="grid h-9 w-9 place-items-center rounded-full border-2 border-ink bg-panel text-base">{x.e}</span>;
              })}
            </div>
            <span className="text-sm text-mute">{agen.length + 1} anggota tim siap kerja</span>
          </div>
          <div className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-3 md:grid-cols-4">
            {[[`${agen.length + 1}`, "anggota tim AI"], [`${t.steps.length}`, "tahap kerja"], (info?.stat ?? ["3", "format file"]), ["100%", "kamu yang setujui"]].map(([a, b]) => (
              <div key={b} className="card p-4">
                <div className="text-2xl font-extrabold md:text-3xl">{a}</div>
                <div className="mt-1 text-xs text-mute">{b}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Masalah */}
      {info?.masalah && (
        <section className="mx-auto max-w-3xl px-4 py-14 text-center">
          <h2 className="text-2xl font-extrabold md:text-4xl">{info.masalah[0]}</h2>
          <p className="mt-4 text-base text-mute md:text-lg">{info.masalah[1]}</p>
        </section>
      )}

      {/* Video */}
      {slug === "ebook" && (
        <section id="tutorial" className="mx-auto max-w-4xl scroll-mt-20 px-4 py-10">
          <Judul kecil="Lihat cara kerjanya" sub="Dari menyambungkan Axelon ke Claude sampai file PDF jadi, 2 menit.">Tonton dulu, baru mulai</Judul>
          <div className="card mt-8 overflow-hidden">
            <div className="relative aspect-video w-full bg-black">
              <iframe src={`https://www.youtube-nocookie.com/embed/${YT_ID}?rel=0&modestbranding=1`} title="Cara pakai Tim Ebook & Modul Axelon"
                loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin" allowFullScreen className="absolute inset-0 h-full w-full" />
            </div>
          </div>
        </section>
      )}

      {/* Yang dikerjakan */}
      {info && (
        <section className="mx-auto max-w-6xl px-4 py-14">
          <Judul kecil="Yang dikerjakan tim">{info.judulHasil ?? "Kamu terima beres, tinggal jual"}</Judul>
          <div className="mt-10 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3">
            {info.hasil.map((h, i) => (
              <div key={h.nama} className="card min-w-0 break-words p-4 md:p-6">
                <span className="bob text-3xl" style={{ animationDelay: `${i * 0.3}s` }}>{h.ikon}</span>
                <div className="mt-4 font-semibold">{h.nama}</div>
                <p className="mt-1 text-xs text-mute md:text-sm">{h.ket}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Cara kerja */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <Judul kecil="Cara kerja" sub="Di tiap tahap kamu lihat hasilnya dulu, lalu bilang &quot;lanjut&quot; atau &quot;revisi&quot;.">Tahap demi tahap, kamu yang pegang kendali</Judul>
        <ol className="mt-10 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          {t.steps.map((s, i) => (
            <li key={s.key} className="card min-w-0 break-words p-4 md:p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-sm font-bold">{i + 1}</span>
                <span className="text-xl">{s.emoji}</span>
              </div>
              <div className="mt-3 font-semibold">{s.title}</div>
              <div className="text-xs text-violet-300">oleh {s.agent}</div>
              <p className="mt-2 text-xs text-mute md:text-sm">{info?.tahap?.[s.key] ?? s.output}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Harga */}
      <section id="harga" className="mx-auto max-w-2xl scroll-mt-20 px-4 py-14">
        <div className="card relative overflow-hidden border-brand/60 p-6 text-center md:p-10">
          <div className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-48 w-2/3 rounded-full bg-brand/30 blur-3xl" />
          <div className="relative">
            <div className="text-xs font-semibold uppercase tracking-widest text-violet-300">Paket {paket.name}</div>
            <div className="mt-3 text-4xl font-extrabold md:text-5xl">{paket.price ? rupiah(paket.price) : "Gratis"}</div>
            <div className="mt-1 text-sm text-mute">{paket.price ? (bln > 1 ? `per bulan · minimal ${bln} bulan (${rupiah(paket.price * bln)} dibayar di muka)` : "per bulan") : "tanpa kartu kredit"}</div>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {[{ e: t.director.emoji, n: `${t.director.name} (direktur)` }, ...agen.map((a) => ({ e: a.emoji, n: a.agent }))].map((x) => (
                <span key={x.n} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/5 py-1 pl-1 pr-3 text-xs">{agentPhoto(t.slug, x.n.split(" ")[0]) ? <img src={agentPhoto(t.slug, x.n.split(" ")[0])!} alt="" className="h-5 w-5 rounded-full object-cover" /> : <span className="pl-1">{x.e}</span>} {x.n}</span>
              ))}
            </div>
            <div className="cta-glow mt-7 rounded-xl">
              {paket.price ? <UpgradeButton plan={paket.id} loggedIn={!!user} email={user?.email} next={`/tim/${t.slug}#harga`} label="Daftar & langganan →" />
                : <Link href={mulai} className="btn-primary w-full px-6 py-3.5 text-base">Mulai sekarang →</Link>}
            </div>
            <div className="mt-3 text-xs text-mute">🔒 Pembayaran aman via QRIS / Virtual Account · aktif otomatis setelah bayar</div>
          </div>
        </div>
      </section>

      {/* Termasuk / belum */}
      {info?.termasuk && (
        <section className="mx-auto grid max-w-4xl gap-4 px-4 py-10 md:grid-cols-2">
          <div className="card p-6">
            <h3 className="text-lg font-bold">Sudah termasuk</h3>
            <ul className="mt-4 space-y-2.5 text-sm">{info.termasuk.map((c) => <li key={c} className="flex gap-2"><span className="text-lime">✓</span><span className="text-mute">{c}</span></li>)}</ul>
          </div>
          <div className="card p-6">
            <h3 className="text-lg font-bold">Belum termasuk</h3>
            <ul className="mt-4 space-y-2.5 text-sm">{(info.belum ?? []).map((c) => <li key={c} className="flex gap-2"><span className="text-red-300">✕</span><span className="text-mute">{c}</span></li>)}</ul>
          </div>
        </section>
      )}

      {/* Tim */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <Judul kecil="Kenalan dengan tim" sub="Kamu cukup ngobrol dengan direkturnya. Dia yang membagi tugas dan memeriksa hasil.">Satu direktur, {agen.length} agen spesialis</Judul>
        <div className="mt-10 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          {[{ agent: t.director.name, emoji: t.director.emoji, peran: "Direktur", ket: "Memimpin tim, menjaga urutan, dan cek kualitas sebelum hasil sampai ke kamu.", dir: true },
            ...agen.map((s) => ({ agent: s.agent, emoji: s.emoji, peran: t.steps.filter((x) => x.agent === s.agent).map((x) => x.title).join(" · "), ket: info?.peran[s.agent] ?? "", dir: false }))].map((a) => (
            <div key={a.agent} className={`card min-w-0 break-words overflow-hidden ${a.dir ? "border-brand/60" : ""}`}>
              {agentPhoto(t.slug, a.agent) ? (
                <div className="relative aspect-[4/5] bg-white">
                  <img src={agentPhoto(t.slug, a.agent)!} alt={a.agent} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                  {a.dir && <span className="absolute left-2 top-2 rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">Direktur</span>}
                </div>
              ) : (
                <div className={`grid aspect-[4/3] place-items-center text-5xl md:text-6xl ${a.dir ? "bg-brand/25" : "bg-white/5"}`}><span className="bob">{a.emoji}</span></div>
              )}
              <div className="p-4">
                <div className="font-bold">{a.agent}</div>
                <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-violet-300">{a.peran}</div>
                {a.ket && <p className="mt-2 text-xs text-mute md:text-sm">{a.ket}</p>}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      {info && (
        <section className="mx-auto max-w-3xl px-4 py-14">
          <Judul kecil="FAQ">Pertanyaan yang sering muncul</Judul>
          <div className="mt-8 space-y-3">
            {info.faq.map(([q, a]) => (
              <details key={q} className="card group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">{q}<span className="text-xl text-mute transition group-open:rotate-45">+</span></summary>
                <p className="mt-3 text-sm text-mute">{a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {/* Penutup */}
      <section className="mx-auto max-w-4xl px-4 pb-20 pt-6">
        <div className="card flex flex-col items-center gap-4 p-8 text-center md:p-12">
          <h2 className="text-2xl font-extrabold md:text-4xl">Siap punya tim {t.name.toLowerCase()} sendiri?</h2>
          <p className="max-w-xl text-mute">Daftar gratis, sambungkan ke Claude atau ChatGPT, dan biarkan {t.director.name} memimpin timnya.{info ? ` Contoh perintah pertama: "${info.contoh}".` : ""}</p>
          <Link href={mulai} className="btn-primary cta-glow w-full px-7 py-3.5 text-base sm:w-auto">Mulai sekarang →</Link>
        </div>
      </section>

      <StickyBuyBar label={bln > 1 ? `Paket ${paket.name} · min. ${bln} bulan` : `Paket ${paket.name}`} harga={harga} href="#harga" />
    </div>
  );
}
