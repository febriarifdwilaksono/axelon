"use client";
// Studio AI di dalam ruang kerja proyek: galeri hasil generate proyek + kolom perintah di bawah
// (jenis, model berharga, pilihan seperti rasio/durasi, jumlah, tombol Generate dengan harga).
// Hasil yang selesai otomatis disalin server ke Drive proyek, tab Hasil AI, dan papan tugas.
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { KATEGORI, MODELS, MODUS, TIERS, bawaan, modelOf, modusOf, type Kategori, type Modus, type Param } from "@/lib/studio/katalog";
import { hargaDari, labelHarga, mulaiDari, rincianHarga, type TabelHarga } from "@/lib/studio/hitung";
import type { SetelanHarga } from "@/lib/studio/harga";
import { PilihSuara } from "@/components/pilih-suara";
import { suaraShortlist } from "@/lib/suara/daftar";

export type JobProyek = { id: number; model: string; nama: string; kategori: Kategori; prompt: string; koin: number; status: string; error: string | null; hasil: string[]; dibuat: string };
const rp = (n: number) => n.toLocaleString("id-ID");
const KAT_IKON: Record<Kategori, string> = { gambar: "🖼️", video: "🎬", suara: "🎵" };
const KAT_LABEL: Record<Kategori, string> = { gambar: "Gambar AI", video: "Video AI", suara: "Suara AI" };

/** Popover sederhana di atas tombol chip. */
function Chip({ label, ikon, children, lebar = "w-72", aktif }: { label: string; ikon?: string; children: (tutup: () => void) => React.ReactNode; lebar?: string; aktif?: boolean }) {
  const [buka, setBuka] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!buka) return;
    const klik = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setBuka(false); };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setBuka(false);
    document.addEventListener("mousedown", klik);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", klik); document.removeEventListener("keydown", esc); };
  }, [buka]);
  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setBuka((b) => !b)} aria-expanded={buka} className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-2 text-xs font-semibold transition ${aktif || buka ? "border-brand/70 bg-brand/15" : "border-line bg-white/[0.03] hover:border-brand/50"}`}>
        {ikon && <span>{ikon}</span>}
        {label}
        <span className="text-[9px] text-mute">▾</span>
      </button>
      {buka && <div className={`absolute bottom-full left-0 z-40 mb-2 max-h-[22rem] overflow-y-auto rounded-2xl border border-line bg-panel p-2 shadow-2xl ${lebar}`}>{children(() => setBuka(false))}</div>}
    </div>
  );
}

export function StudioProyek({ pid, tabel, setelan, koinAwal, jobsAwal }: { pid: number; tabel: TabelHarga; setelan: SetelanHarga; koinAwal: number; jobsAwal: JobProyek[] }) {
  const tersedia = (k: string) => mulaiDari(tabel, setelan, k) != null;
  const awal = MODELS.find((m) => tersedia(m.key)) ?? MODELS[0];
  const [kat, setKat] = useState<Kategori>(awal.kategori);
  const [key, setKey] = useState(awal.key);
  const [modus, setModus] = useState<Modus>("teks");
  const [vals, setVals] = useState<Record<string, unknown>>(bawaan(awal));
  const [jumlah, setJumlah] = useState(1);
  const [koin, setKoin] = useState(koinAwal);
  const [jobs, setJobs] = useState<JobProyek[]>(jobsAwal);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [filter, setFilter] = useState<"semua" | Kategori>("semua");
  const [hanyaBerhasil, setHanyaBerhasil] = useState(false);
  const [kolom, setKolom] = useState(4);
  const [preview, setPreview] = useState<Record<string, string>>({});
  const [lihat, setLihat] = useState<JobProyek | null>(null);
  const [namaSuara, setNamaSuara] = useState("");
  const m = modelOf(key)!;
  const harga = useMemo(() => hargaDari(tabel, setelan, key, vals), [tabel, setelan, key, vals]);
  const total = harga ? harga.koin * jumlah : 0;
  const utama = m.params.find((p) => p.type === "teks") as Extract<Param, { type: "teks" }> | undefined;
  const fotoParam = m.params.find((p) => p.type === "gambar") as Extract<Param, { type: "gambar" }> | undefined;
  const lain = m.params.filter((p) => p !== utama && p !== fotoParam);

  function pilihModel(k: string) {
    const mm = modelOf(k)!;
    setKey(k);
    setKat(mm.kategori);
    setVals((v) => ({ ...bawaan(mm), ...(mm.kategori === modelOf(key)?.kategori && typeof v[utama?.key ?? "prompt"] === "string" ? { [mm.params.find((p) => p.type === "teks")?.key ?? "prompt"]: v[utama?.key ?? "prompt"] } : {}) }));
    setErr("");
  }
  // Video: pilih cara pakai (teks → video / foto → video); model yang cocok saja yang tampil.
  const cocok = (x: (typeof MODELS)[number], md: Modus) => x.kategori !== "video" || modusOf(x).includes(md);
  function pilihKat(k: Kategori) {
    const mm = MODELS.find((x) => x.kategori === k && cocok(x, modus) && tersedia(x.key)) ?? MODELS.find((x) => x.kategori === k && cocok(x, modus)) ?? MODELS.find((x) => x.kategori === k);
    if (mm) pilihModel(mm.key);
  }
  function pilihModus(md: Modus) {
    setModus(md);
    if (kat === "video" && !cocok(m, md)) {
      const mm = MODELS.find((x) => x.kategori === "video" && cocok(x, md) && tersedia(x.key));
      if (mm) pilihModel(mm.key);
    }
    if (md === "teks") setVals((v) => { const n = { ...v }; delete n.gambar; return n; });
  }
  const perluFoto = kat === "video" && modus === "foto";
  const tampilFoto = !!fotoParam && (kat !== "video" || modus === "foto");

  // Pantau job yang masih berjalan
  const jobsRef = useRef(jobs);
  jobsRef.current = jobs;
  useEffect(() => {
    const t = setInterval(async () => {
      for (const j of jobsRef.current.filter((x) => x.status === "antri" || x.status === "jalan")) {
        const r = await fetch(`/api/studio/${j.id}`).catch(() => null);
        if (!r?.ok) continue;
        const nj = (await r.json()) as JobProyek;
        if (nj.status !== j.status) {
          setJobs((xs) => xs.map((x) => (x.id === nj.id ? nj : x)));
          if (nj.status === "gagal") setKoin((k) => k + nj.koin);
        }
      }
    }, 5000);
    return () => clearInterval(t);
  }, []);

  async function unggah(f: File | undefined) {
    if (!f || !fotoParam) return;
    const fd = new FormData();
    fd.append("file", f);
    const r = await fetch("/api/studio/unggah", { method: "POST", body: fd }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (!r?.ok) return setErr(j.error ?? "Gagal mengunggah foto.");
    setPreview((p) => ({ ...p, [j.id]: URL.createObjectURL(f) }));
    setVals((o) => ({ ...o, [fotoParam.key]: j.id }));
  }

  async function generate(e?: React.FormEvent) {
    e?.preventDefault();
    if (!harga || busy) return;
    setErr("");
    setBusy(true);
    for (let i = 0; i < jumlah; i++) {
      const r = await fetch("/api/studio", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ model: key, params: vals, proyek: pid }) }).catch(() => null);
      const j = r ? await r.json().catch(() => ({})) : {};
      if (!r || !r.ok) { setErr(j.error ?? "Gagal memulai."); break; }
      setKoin(j.sisa);
      const st = await fetch(`/api/studio/${j.id}`).then((x) => x.json()).catch(() => null);
      if (st?.id) {
        setJobs((xs) => [st, ...xs]);
        if (st.status === "gagal") setKoin((k) => k + st.koin);
      }
    }
    setBusy(false);
  }

  const tampil = jobs.filter((j) => (filter === "semua" || j.kategori === filter) && (!hanyaBerhasil || j.status === "selesai"));
  const kurang = harga ? koin < total : false;

  return (
    <div className="flex min-h-[70vh] flex-col">
      {/* Bilah atas: judul, ukuran grid, filter jenis & status */}
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto font-bold">Hasil generate <span className="text-xs font-normal text-mute">({tampil.length}/{jobs.length})</span></h2>
        <label className="hidden items-center gap-2 rounded-xl border border-line px-3 py-1.5 text-xs text-mute sm:flex">
          ▦ <input type="range" min={2} max={6} value={kolom} onChange={(e) => setKolom(Number(e.target.value))} aria-label="Ukuran grid" className="w-20 accent-violet-500" /> {kolom}
        </label>
        <div className="flex rounded-xl border border-line p-0.5 text-xs">
          {(["semua", "gambar", "video", "suara"] as const).map((f) => (
            <button key={f} type="button" onClick={() => setFilter(f)} className={`rounded-lg px-2.5 py-1 ${filter === f ? "bg-white/10 font-semibold text-white" : "text-mute hover:text-white"}`}>{f === "semua" ? "✦ Semua" : `${KAT_IKON[f]} ${f[0].toUpperCase()}${f.slice(1)}`}</button>
          ))}
        </div>
        <div className="flex rounded-xl border border-line p-0.5 text-xs">
          <button type="button" onClick={() => setHanyaBerhasil(false)} className={`rounded-lg px-2.5 py-1 ${!hanyaBerhasil ? "bg-white/10 font-semibold" : "text-mute"}`}>Semua</button>
          <button type="button" onClick={() => setHanyaBerhasil(true)} className={`rounded-lg px-2.5 py-1 ${hanyaBerhasil ? "bg-white/10 font-semibold" : "text-mute"}`}>Berhasil</button>
        </div>
      </div>

      {/* Galeri */}
      <div className="flex-1 py-4">
        {tampil.length === 0 ? (
          <div className="grid h-full min-h-64 place-items-center text-center text-sm text-mute">
            <div><div className="text-4xl opacity-40">🖼️</div><p className="mt-2">Belum ada hasil generate. Tulis yang kamu bayangkan di bawah, lalu klik Generate.</p><p className="mt-1 text-xs">Hasilnya otomatis masuk Drive, Hasil AI, dan papan tugas proyek ini.</p></div>
          </div>
        ) : (
          <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${kolom}, minmax(0, 1fr))` }}>
            {tampil.map((j) => {
              const jalan = j.status === "antri" || j.status === "jalan";
              return (
                <button key={j.id} type="button" onClick={() => j.status === "selesai" && setLihat(j)} className="group relative aspect-square overflow-hidden rounded-xl border border-line/70 bg-white/[0.03] text-left">
                  {j.status === "selesai" && j.hasil[0] ? (
                    j.kategori === "gambar" ? <img src={j.hasil[0]} alt={j.prompt} loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
                    : j.kategori === "video" ? <video src={j.hasil[0]} muted playsInline preload="metadata" className="h-full w-full object-cover" />
                    : <div className="grid h-full place-items-center bg-gradient-to-br from-brand/30 to-brand-2/20 text-4xl">🎵</div>
                  ) : (
                    <div className="grid h-full place-items-center p-3 text-center text-xs text-mute">
                      {jalan ? <div><div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-white/20 border-t-white" /><div className="mt-2">Sedang dibuat…</div></div> : <div className="text-red-300">✕ {j.error ?? "Gagal"}</div>}
                    </div>
                  )}
                  <span className="absolute left-2 top-2 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] text-white backdrop-blur">{KAT_IKON[j.kategori]} {j.nama}</span>
                  <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/80 to-transparent px-2 pb-1.5 pt-5 text-[10px] text-white/90 opacity-0 transition group-hover:opacity-100">🪙 {rp(j.koin)} · {j.prompt}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Kolom perintah */}
      <form onSubmit={generate} className="sticky bottom-20 z-30 rounded-2xl border border-line bg-panel/95 p-3 shadow-2xl backdrop-blur">
        <div className="flex gap-3">
          {tampilFoto && fotoParam && (
            <label title={fotoParam.hint ?? fotoParam.label} className="grid h-16 w-16 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-xl border border-dashed border-line text-xl text-mute hover:border-brand">
              {typeof vals[fotoParam.key] === "string" && preview[vals[fotoParam.key] as string] ? <img src={preview[vals[fotoParam.key] as string]} alt="Foto acuan" className="h-full w-full object-cover" /> : fotoParam.wajib || perluFoto ? <span className="text-center text-[10px] leading-tight text-amber-300">+ Foto<br />wajib</span> : "+"}
              <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => unggah(e.target.files?.[0])} />
            </label>
          )}
          {utama && (
            <textarea
              value={String(vals[utama.key] ?? "")}
              onChange={(e) => setVals((o) => ({ ...o, [utama.key]: e.target.value }))}
              onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) void generate(); }}
              maxLength={utama.max}
              rows={2}
              placeholder={kat === "suara" ? "Tulis teks yang mau dibacakan…" : "Tulis yang kamu bayangkan…"}
              aria-label={utama.label}
              className="min-h-16 flex-1 resize-none bg-transparent text-sm outline-none placeholder:text-mute"
            />
          )}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Chip label={KAT_LABEL[kat]} ikon={KAT_IKON[kat]} lebar="w-48">
            {(tutup) => (
              <div>
                <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wide text-mute">Jenis</div>
                {KATEGORI.map((k) => (
                  <button key={k.key} type="button" onClick={() => { pilihKat(k.key); tutup(); }} className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-sm hover:bg-white/5">
                    <span>{KAT_IKON[k.key]} {KAT_LABEL[k.key]}</span>{kat === k.key && <span>✓</span>}
                  </button>
                ))}
              </div>
            )}
          </Chip>
          {kat === "video" && (
            <Chip label={MODUS.find((x) => x.key === modus)!.label} ikon={MODUS.find((x) => x.key === modus)!.ikon} lebar="w-64">
              {(tutup) => (
                <div>
                  <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wide text-mute">Cara membuat video</div>
                  {MODUS.map((x) => (
                    <button key={x.key} type="button" onClick={() => { pilihModus(x.key); tutup(); }} className="flex w-full items-start justify-between gap-2 rounded-lg px-2 py-2 text-left hover:bg-white/5">
                      <span><span className="block text-sm font-semibold">{x.ikon} {x.label}</span><span className="block text-[11px] text-mute">{x.ket}</span></span>{modus === x.key && <span>✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </Chip>
          )}
          {kat !== "suara" && <Chip label={m.nama} ikon="◆" lebar="w-80">
            {(tutup) => (
              <div>
                {TIERS.map((g) => (
                  <div key={g.key} className="mb-1">
                    <div className="px-2 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wide text-mute" title={g.ket}>{g.ikon} {g.label}</div>
                    {MODELS.filter((x) => x.kategori === kat && x.tier === g.key && cocok(x, modus)).map((x) => {
                      const mulai = mulaiDari(tabel, setelan, x.key);
                      const lb = labelHarga(tabel, setelan, x.key);
                      return (
                        <button key={x.key} type="button" disabled={mulai == null} onClick={() => { pilihModel(x.key); tutup(); }} className="flex w-full items-start justify-between gap-3 rounded-lg px-2 py-2 text-left hover:bg-white/5 disabled:opacity-40">
                          <span className="min-w-0"><span className="block text-sm font-semibold">{x.nama} {key === x.key && "✓"} <span className="text-[10px] font-normal text-mute">· {x.pembuat}</span></span><span className="block truncate text-[11px] text-mute">{x.ringkas}</span>{x.kategori === "video" && <span className="mt-0.5 block text-[10px] text-mute/80">{modusOf(x).map((md) => (md === "teks" ? "✍️ Teks" : "🖼️ Foto")).join(" · ")}</span>}</span>
                          <span className="shrink-0 text-right text-[11px] text-lime">{mulai == null || !lb ? "–" : <><span className="block font-semibold">🪙 {lb.utama}</span>{lb.sub && <span className="block text-[10px] font-normal text-lime/70">{lb.sub}</span>}</>}</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </Chip>}
          {lain.map((p) =>
            p.type === "suara" ? (
              <Chip key={p.key} label={namaSuara || suaraShortlist(String(vals[p.key] ?? ""))?.nama || "Pilih suara"} ikon="🎙️" lebar="w-[min(34rem,90vw)]" aktif>
                {() => <PilihSuara ringkas value={String(vals[p.key] ?? "")} onChange={(id, nama) => { setVals((o) => ({ ...o, [p.key]: id })); setNamaSuara(nama); }} />}
              </Chip>
            ) :
            p.type === "pilih" ? (
              <Chip key={p.key} label={p.options.find((o) => o.v === vals[p.key])?.l ?? p.label} ikon={p.key === "rasio" ? "▭" : undefined} lebar="w-64">
                {(tutup) => (
                  <div>
                    <div className="flex items-center justify-between px-2 pb-2 text-xs font-semibold">{p.label}<button type="button" onClick={() => setVals((o) => ({ ...o, [p.key]: p.default }))} className="text-[11px] font-normal text-mute hover:text-white">↺ Reset</button></div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {p.options.map((o) => (
                        <button key={o.v} type="button" onClick={() => { setVals((x) => ({ ...x, [p.key]: o.v })); tutup(); }} className={`rounded-xl border px-2 py-2.5 text-center text-[11px] ${vals[p.key] === o.v ? "border-brand bg-brand/20 font-semibold" : "border-line hover:border-brand/50"}`}>{o.l}</button>
                      ))}
                    </div>
                  </div>
                )}
              </Chip>
            ) : p.type === "saklar" ? (
              <button key={p.key} type="button" title={p.hint} onClick={() => setVals((o) => ({ ...o, [p.key]: !o[p.key] }))} className={`rounded-xl border px-3 py-2 text-xs font-semibold ${vals[p.key] ? "border-brand/70 bg-brand/15" : "border-line text-mute"}`}>{vals[p.key] ? "✓ " : ""}{p.label}</button>
            ) : p.type === "teks" ? (
              <Chip key={p.key} label={p.label} lebar="w-80" aktif={!!vals[p.key]}>
                {() => <textarea value={String(vals[p.key] ?? "")} onChange={(e) => setVals((o) => ({ ...o, [p.key]: e.target.value }))} maxLength={p.max} rows={4} placeholder={p.placeholder} className="input text-sm" />}
              </Chip>
            ) : null,
          )}
          <Chip label={`Jumlah: ${jumlah}`} lebar="w-40">
            {(tutup) => (
              <div className="grid grid-cols-3 gap-1.5">
                {[1, 2, 3].map((n) => <button key={n} type="button" onClick={() => { setJumlah(n); tutup(); }} className={`rounded-lg border py-2 text-sm ${jumlah === n ? "border-brand bg-brand/20" : "border-line"}`}>{n}</button>)}
              </div>
            )}
          </Chip>
          <div className="ml-auto flex items-center gap-3">
            {harga && <span className="hidden text-[11px] text-amber-200/80 md:block" title="Rincian harga">{rincianHarga(key, harga.koin, harga.satuan)}{jumlah > 1 ? ` × ${jumlah}` : ""}</span>}
            <span className="hidden text-[11px] text-mute sm:block">Saldo 🪙 {rp(koin)}{kurang && <> · <Link href="/app/koin" className="text-violet-300">Isi koin</Link></>}</span>
            <button disabled={busy || !harga || kurang || !String(vals[utama?.key ?? ""] ?? "").trim() || ((!!fotoParam?.wajib || perluFoto) && !!fotoParam && !vals[fotoParam.key])} className="rounded-xl bg-amber-300 px-4 py-2 text-sm font-bold text-ink transition hover:bg-amber-200 disabled:opacity-40">
              {busy ? "Memulai…" : `Generate ✦ ${harga ? `🪙 ${rp(total)}` : "–"}`}
            </button>
          </div>
        </div>
        {err && <p className="mt-2 rounded-lg bg-red-500/10 px-3 py-1.5 text-xs text-red-300">{err}</p>}
      </form>
      <p className="mt-2 text-center text-[10px] text-mute">Koin dipotong saat mulai dan kembali otomatis kalau gagal. Nama model adalah merek dagang pemiliknya; Axelon bukan mitra resmi mereka.</p>

      {lihat && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4" onClick={() => setLihat(null)} role="presentation">
          <div role="dialog" aria-modal="true" aria-label="Pratinjau hasil" onClick={(e) => e.stopPropagation()} className="card max-h-[92vh] w-full max-w-3xl overflow-auto">
            {lihat.kategori === "video" ? <video src={lihat.hasil[0]} controls autoPlay playsInline className="max-h-[70vh] w-full bg-black" /> : lihat.kategori === "suara" ? <audio src={lihat.hasil[0]} controls autoPlay className="w-full p-4" /> : <img src={lihat.hasil[0]} alt={lihat.prompt} className="max-h-[70vh] w-full object-contain" />}
            <div className="flex items-start justify-between gap-3 p-4 text-sm">
              <div className="min-w-0"><div className="font-semibold">{lihat.nama} · 🪙 {rp(lihat.koin)}</div><div className="mt-1 text-xs text-mute">{lihat.prompt}</div></div>
              <div className="flex shrink-0 gap-2">
                <a href={`${lihat.hasil[0]}&unduh=1`} className="btn-primary px-3 py-1.5 text-xs">Unduh</a>
                <button type="button" onClick={() => setLihat(null)} className="btn-ghost px-3 py-1.5 text-xs">Tutup</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
