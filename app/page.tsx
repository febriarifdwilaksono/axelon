import Link from "next/link";
import { TEAMS_AKTIF } from "@/lib/teams";
import { TOOLS } from "@/lib/tools";
import { PLANS, rupiah, minMonths, teamPrice } from "@/lib/plans";
import { agentThumb as agentPhoto } from "@/lib/agent-photo";
import { RotatingWord } from "@/components/rotating-word";

export const metadata = {
  alternates: { canonical: "https://axelon.online/" },
};

const ebook = TEAMS_AKTIF.find((t) => t.slug === "ebook") ?? TEAMS_AKTIF[0];
const anggota = [
  { n: ebook.director.name, e: ebook.director.emoji, r: "Direktur" },
  ...Array.from(new Map(ebook.steps.map((s) => [s.agent, s])).values()).map((s) => ({ n: s.agent, e: s.emoji, r: s.title })),
];

const COCOK = [
  ["🎓", "Mentor & guru", "Ubah materi ajar jadi modul atau ebook berbayar."],
  ["💼", "Konsultan & coach", "Kemas metode kerjamu jadi produk digital."],
  ["🛍️", "Pemilik UMKM", "Bikin ebook bonus atau lead magnet untuk pembeli."],
  ["📱", "Kreator konten", "Punya produk digital pertama dari audiensmu."],
  ["🧑‍🍳", "Praktisi & hobiis", "Resep, tips, atau panduan dari pengalaman sendiri."],
  ["🏫", "Lembaga kursus", "Modul latihan dan kurikulum kursus online."],
];

const FAQ: [string, string][] = [
  ["Axelon itu apa?", "Axelon adalah tim AI untuk UMKM dan kreator Indonesia. Tiap platform dipimpin satu direktur AI dengan beberapa agen spesialis. Yang sudah buka sekarang: Tim Ebook & Modul dan Tim Konten TikTok."],
  ["Perlu aplikasi apa?", "Claude milikmu (claude.ai, Desktop, atau Code) atau ChatGPT berbayar (Plus/Pro/Business). Axelon dipasang sekali sebagai konektor, lalu kamu tinggal ngobrol dengan direkturnya."],
  ["Harus jago menulis atau desain?", "Tidak. Kamu menjawab pertanyaan dan menyetujui tiap tahap. Riset, naskah, cover, dan file akhirnya dikerjakan tim."],
  ["Isinya dikarang AI?", "Tidak boleh. Cerita, angka, dan klaim diambil dari jawabanmu dan sumber yang jelas. Yang belum ada ditandai supaya kamu isi."],
  ["Berapa harganya?", `Tim Ebook & Modul ${rupiah(PLANS.ebook.price)}/bulan dan Tim Konten TikTok ${rupiah(PLANS.tiktok.price)}/bulan, masing-masing minimal ${minMonths(PLANS.ebook)} bulan. Alat gambar di browser gratis selamanya.`],
];

export default function Home() {
  const hg = teamPrice(ebook.slug, ebook.free);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": "https://axelon.online/#org", name: "Axelon", url: "https://axelon.online/", logo: "https://axelon.online/platform/ebook.jpg" },
      { "@type": "WebSite", "@id": "https://axelon.online/#web", name: "Axelon", url: "https://axelon.online/", inLanguage: "id-ID", publisher: { "@id": "https://axelon.online/#org" } },
      { "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ],
  };
  const pita = anggota.map((a) => a);

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="blob pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand/30 blur-3xl" />
        <div className="blob pointer-events-none absolute -right-20 top-40 h-80 w-80 rounded-full bg-brand-2/20 blur-3xl" style={{ animationDelay: "-6s" }} />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-10 md:grid-cols-2 md:pb-20 md:pt-16">
          <div className="order-2 text-center md:order-1 md:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-xs text-mute">
              <span className="h-2 w-2 rounded-full bg-lime" /> Tim AI untuk UMKM &amp; kreator Indonesia
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] md:text-6xl">
              Ubah keahlianmu jadi{" "}
              <RotatingWord words={["ebook siap jual", "modul latihan", "kursus online", "produk digital"]} className="grad-text" />
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base text-mute md:mx-0 md:text-lg">
              Ngobrol dengan {ebook.director.name}, direktur AI kamu. Timnya mengerjakan riset, outline, naskah, edit, cover, sampai file PDF, EPUB, dan DOCX. Kamu tinggal setujui tiap tahap.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row md:justify-start">
              <Link href={`/tim/${ebook.slug}`} className="btn-primary cta-glow px-7 py-3.5 text-base">Lihat Tim Ebook →</Link>
              <Link href="/daftar" className="btn-ghost px-6 py-3.5 text-base">Daftar gratis</Link>
            </div>
            <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-mute md:justify-start">
              <li>✓ {hg.teks}</li>
              <li>✓ Jalan di Claude & ChatGPT</li>
              <li>✓ Alat gambar gratis</li>
            </ul>
          </div>
          <div className="order-1 md:order-2">
            <div className="relative mx-auto max-w-lg">
              <img src="/platform/ebook-800.webp" alt="Tim AI Ebook & Modul Axelon" width={800} height={450} fetchPriority="high"
                className="aspect-video w-full rounded-2xl border border-line object-cover shadow-2xl" />
              <div className="card absolute -bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap px-4 py-2.5 shadow-xl md:left-6 md:translate-x-0">
                <div className="flex -space-x-2">
                  {anggota.slice(0, 5).map((a) => {
                    const f = agentPhoto(ebook.slug, a.n);
                    return f ? <img key={a.n} src={f} alt={a.n} width={32} height={32} className="h-8 w-8 rounded-full border-2 border-ink object-cover" />
                      : <span key={a.n} className="grid h-8 w-8 place-items-center rounded-full border-2 border-ink bg-panel">{a.e}</span>;
                  })}
                </div>
                <span className="text-xs"><b>{anggota.length} anggota tim</b> <span className="text-mute">siap kerja</span></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pita tim */}
      <div className="overflow-hidden border-y border-line bg-white/[0.02] py-4">
        <div className="marquee flex w-max gap-4">
          {[...pita, ...pita, ...pita, ...pita].map((a, i) => {
            const f = agentPhoto(ebook.slug, a.n);
            return (
              <div key={i} className="flex items-center gap-2.5 rounded-full border border-line bg-panel/70 py-1.5 pl-1.5 pr-4">
                {f ? <img src={f} alt="" width={32} height={32} loading="lazy" className="h-8 w-8 rounded-full object-cover" /> : <span className="grid h-8 w-8 place-items-center">{a.e}</span>}
                <span className="whitespace-nowrap text-sm"><b>{a.n}</b> <span className="text-mute">· {a.r}</span></span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Masalah vs solusi */}
      <section className="mx-auto max-w-6xl px-4 py-16 md:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold md:text-4xl">Bikin ebook sendiri itu kerjaan lima orang</h2>
          <p className="mt-3 text-mute">Riset, nulis, ngedit, desain cover, rapihin PDF. Sekarang cukup satu obrolan.</p>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <div className="card p-6">
            <h3 className="text-lg font-bold text-red-300">😩 Cara lama</h3>
            <ul className="mt-4 space-y-3 text-sm text-mute">
              {["Berminggu-minggu nulis sendiri, sering berhenti di tengah", "Bayar desainer cover dan layouter terpisah", "Bingung judul dan isi yang laku dicari pembeli", "Tata letak berantakan, sub-bab terpotong"].map((x) => <li key={x} className="flex gap-2"><span>✕</span>{x}</li>)}
            </ul>
          </div>
          <div className="card border-brand/50 p-6">
            <h3 className="text-lg font-bold text-lime">🚀 Dengan Axelon</h3>
            <ul className="mt-4 space-y-3 text-sm">
              {["Tim AI kerja tahap demi tahap, kamu tinggal setujui", "Cover, teks jualan, PDF, EPUB, DOCX dalam satu alur", "Riset pembaca dan pesaing sebelum mulai menulis", "Tata letak rapi otomatis, dicek kualitasnya"].map((x) => <li key={x} className="flex gap-2"><span className="text-lime">✓</span>{x}</li>)}
            </ul>
          </div>
        </div>
      </section>

      {/* Platform aktif */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-xs font-semibold uppercase tracking-widest text-violet-300">Platform AI</div>
          <h2 className="mt-2 text-3xl font-extrabold md:text-4xl">Satu direktur, banyak agen spesialis</h2>
        </div>
        {TEAMS_AKTIF.map((t) => {
          const p = teamPrice(t.slug, t.free);
          const n = new Set(t.steps.map((s) => s.agent)).size;
          return (
            <Link key={t.slug} href={`/tim/${t.slug}`} className="card group mt-10 flex flex-col overflow-hidden transition hover:border-brand md:flex-row">
              <img src={t.slug === "ebook" ? "/platform/ebook-800.webp" : `/platform/${t.slug}.jpg`} alt={`Tim ${t.name}`} width={800} height={450} loading="lazy" className="aspect-video w-full object-cover md:w-1/2" />
              <div className="flex flex-1 flex-col p-6 md:p-8">
                <div className="text-xs text-mute">{t.emoji} Dipimpin {t.director.name} · {n} agen · {t.steps.length} tahap</div>
                <h3 className="mt-2 text-2xl font-extrabold">{t.name}</h3>
                <p className="mt-3 text-sm text-mute">{t.tagline}</p>
                <div className="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-2 pt-6">
                  <div><span className="text-3xl font-extrabold">{p.teks}</span> {p.sub && <span className="text-xs text-mute">{p.sub}</span>}</div>
                  <span className="whitespace-nowrap font-semibold text-violet-300 group-hover:text-white">Lihat detail →</span>
                </div>
              </div>
            </Link>
          );
        })}
        <p className="mt-4 text-center text-sm text-mute">Platform lain (konten, iklan, video, dan lainnya) menyusul.</p>
      </section>

      {/* Cocok untuk */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold md:text-4xl">Cocok buat siapa?</h2>
          <p className="mt-3 text-mute">Siapa pun yang punya ilmu atau pengalaman yang layak dibagikan.</p>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {COCOK.map(([i, a, b]) => (
            <div key={a} className="card min-w-0 p-4 md:p-6">
              <div className="text-2xl">{i}</div>
              <h3 className="mt-3 font-semibold">{a}</h3>
              <p className="mt-1 text-xs text-mute md:text-sm">{b}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Cara kerja */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold md:text-4xl">Mulai dalam 3 langkah</h2>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            ["1", "Daftar gratis", "Cukup email dan password, tanpa kartu kredit."],
            ["2", "Sambungkan ke Claude / ChatGPT", "Salin satu link konektor, tempel di Claude atau ChatGPT, klik Izinkan."],
            ["3", `Ngobrol dengan ${ebook.director.name}`, "Ceritakan topik dan pembacamu. Timnya bekerja, kamu menyetujui tiap tahap."],
          ].map(([n, a, b]) => (
            <div key={n} className="card p-6">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-brand font-bold">{n}</div>
              <h3 className="mt-4 font-semibold">{a}</h3>
              <p className="mt-1 text-sm text-mute">{b}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Alat gratis */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
          <div>
            <h2 className="text-3xl font-extrabold md:text-4xl">Bonus: alat gambar gratis</h2>
            <p className="mt-2 text-mute">Diproses di perangkatmu, foto tidak diunggah. Gratis tanpa batas, tanpa daftar.</p>
          </div>
          <Link href="/alat" className="btn-ghost shrink-0">Lihat semua alat</Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-5 md:gap-4">
          {TOOLS.map((t) => (
            <Link key={t.slug} href={`/alat/${t.slug}`} className="card min-w-0 p-4 transition hover:border-brand md:p-5">
              <div className="text-2xl">{t.icon}</div>
              <h3 className="mt-3 text-sm font-semibold md:text-base">{t.name}</h3>
              <p className="mt-1 hidden text-sm text-mute md:block">{t.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Harga ringkas */}
      <section className="mx-auto max-w-5xl px-4 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold md:text-4xl">Harga jelas dari awal</h2>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <div className="card flex flex-col p-6">
            <h3 className="font-bold">Gratis</h3>
            <div className="mt-2 text-3xl font-extrabold">Rp0</div>
            <p className="mt-2 flex-1 text-sm text-mute">Akun Axelon, alat gambar tanpa batas, dan coba sambungkan ke Claude atau ChatGPT.</p>
            <Link href="/daftar" className="btn-ghost mt-5 w-full">Daftar gratis</Link>
          </div>
          <div className="card flex flex-col border-brand/60 p-6">
            <h3 className="font-bold">{PLANS.ebook.name}</h3>
            <div className="mt-2 text-3xl font-extrabold">{rupiah(PLANS.ebook.price)}<span className="text-base font-medium text-mute">/bulan</span></div>
            <p className="mt-1 text-xs text-mute">Minimal {minMonths(PLANS.ebook)} bulan · {rupiah(PLANS.ebook.price * minMonths(PLANS.ebook))} di muka</p>
            <p className="mt-2 flex-1 text-sm text-mute">Citra + 6 agen, proyek ebook tanpa batas, file PDF/EPUB/DOCX.</p>
            <Link href={`/tim/${ebook.slug}#harga`} className="btn-primary mt-5 w-full">Pilih paket ini</Link>
          </div>
          <div className="card flex flex-col p-6">
            <h3 className="font-bold">{PLANS.tiktok.name}</h3>
            <div className="mt-2 text-3xl font-extrabold">{rupiah(PLANS.tiktok.price)}<span className="text-base font-medium text-mute">/bulan</span></div>
            <p className="mt-1 text-xs text-mute">Minimal {minMonths(PLANS.tiktok)} bulan · {rupiah(PLANS.tiktok.price * minMonths(PLANS.tiktok))} di muka</p>
            <p className="mt-2 flex-1 text-sm text-mute">Satya + 7 agen: riset tren, kalender 30 hari, naskah, caption, cover, sampai video 9:16 siap upload.</p>
            <Link href="/tim/tiktok#harga" className="btn-primary mt-5 w-full">Pilih paket ini</Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-16">
        <h2 className="text-center text-3xl font-extrabold md:text-4xl">Pertanyaan yang sering muncul</h2>
        <div className="mt-8 space-y-3">
          {FAQ.map(([q, a]) => (
            <details key={q} className="card group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">{q}<span className="text-xl text-mute transition group-open:rotate-45">+</span></summary>
              <p className="mt-3 text-sm text-mute">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Penutup */}
      <section className="mx-auto max-w-5xl px-4 pb-20 pt-4">
        <div className="card relative flex flex-col items-center gap-4 overflow-hidden p-8 text-center md:p-14">
          <div className="pointer-events-none absolute -top-24 h-48 w-2/3 rounded-full bg-brand/30 blur-3xl" />
          <h2 className="relative text-3xl font-extrabold md:text-4xl">Ebook pertamamu bisa mulai hari ini</h2>
          <p className="relative max-w-xl text-mute">Daftar gratis, sambungkan ke Claude atau ChatGPT, dan biarkan {ebook.director.name} memimpin timnya.</p>
          <Link href="/daftar" className="btn-primary cta-glow relative px-8 py-3.5 text-base">Daftar gratis sekarang</Link>
        </div>
      </section>

      {process.env.NEXT_PUBLIC_WA_ADMIN && (
        <a href={`https://wa.me/${process.env.NEXT_PUBLIC_WA_ADMIN}?text=${encodeURIComponent("Halo admin Axelon, saya mau tanya soal Tim Ebook & Modul.")}`}
          target="_blank" rel="noopener" aria-label="Chat WhatsApp admin"
          className="wa-pulse fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 2.4 1 2.9.8 3.4.7.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z" /></svg>
        </a>
      )}
    </div>
  );
}
