"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { KATEGORI, MODELS, MODUS, TIERS, bawaan, modelOf, modusOf, type Kategori, type Modus, type Param } from "@/lib/studio/katalog";
import { hargaDari, labelHarga, mulaiDari, rincianHarga, type TabelHarga } from "@/lib/studio/hitung";
import type { SetelanHarga } from "@/lib/studio/harga";
import { PilihSuara } from "@/components/pilih-suara";

type JobPub = { id: number; model: string; nama: string; kategori: Kategori; prompt: string; koin: number; status: string; error: string | null; hasil: string[]; dibuat: string };

const rp = (n: number) => n.toLocaleString("id-ID");

export function Studio({ tabel, setelan, koinAwal, jobsAwal, pilihAwal }: { tabel: TabelHarga; setelan: SetelanHarga; koinAwal: number; jobsAwal: JobPub[]; pilihAwal?: string }) {
  const awal = modelOf(pilihAwal ?? "") ?? MODELS[0];
  const [kat, setKat] = useState<Kategori>(awal.kategori);
  const [key, setKey] = useState(awal.key);
  const [modus, setModus] = useState<Modus>("teks");
  const [vals, setVals] = useState<Record<string, unknown>>(bawaan(awal));
  const [koin, setKoin] = useState(koinAwal);
  const [jobs, setJobs] = useState<JobPub[]>(jobsAwal);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const m = modelOf(key)!;
  const harga = useMemo(() => hargaDari(tabel, setelan, key, vals), [tabel, setelan, key, vals]);

  function pilih(k: string) {
    const mm = modelOf(k)!;
    setKey(k);
    // bawa deskripsi lama kalau ada
    setVals((v) => ({ ...bawaan(mm), ...(typeof v.prompt === "string" ? { prompt: v.prompt } : {}) }));
    setErr("");
  }

  // pantau job yang masih berjalan
  const jobsRef = useRef(jobs);
  jobsRef.current = jobs;
  useEffect(() => {
    const t = setInterval(async () => {
      const pending = jobsRef.current.filter((j) => j.status === "antri" || j.status === "jalan");
      for (const j of pending) {
        const r = await fetch(`/api/studio/${j.id}`).catch(() => null);
        if (!r?.ok) continue;
        const nj = (await r.json()) as JobPub;
        if (nj.status !== j.status) {
          setJobs((xs) => xs.map((x) => (x.id === nj.id ? nj : x)));
          if (nj.status === "gagal") setKoin((k) => k + nj.koin);
        }
      }
    }, 5000);
    return () => clearInterval(t);
  }, []);

  async function go(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const r = await fetch("/api/studio", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ model: key, params: vals }) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    setBusy(false);
    if (!r || !r.ok) return setErr(j.error ?? "Gagal memulai.");
    setKoin(j.sisa);
    const st = await fetch(`/api/studio/${j.id}`).then((x) => x.json()).catch(() => null);
    if (st?.id) {
      setJobs((xs) => [st, ...xs]);
      if (st.status === "gagal") setKoin((k) => k + st.koin);
    }
  }

  const kurang = harga ? koin < harga.koin : false;

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <div className="flex gap-2">
          {KATEGORI.map((k) => (
            <button key={k.key} onClick={() => { setKat(k.key); if (modelOf(key)?.kategori !== k.key) { const mm = MODELS.find((y) => y.kategori === k.key && mulaiDari(tabel, setelan, y.key) != null) ?? MODELS.find((y) => y.kategori === k.key); if (mm) pilih(mm.key); } }} className={`rounded-full border px-4 py-1.5 text-sm ${kat === k.key ? "border-brand bg-brand/20 font-semibold" : "border-line text-mute"}`}>
              {k.icon} {k.label}
            </button>
          ))}
        </div>
        {kat === "video" && (
          <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label="Cara membuat video">
            {MODUS.map((x) => (
              <button
                key={x.key}
                type="button"
                role="tab"
                aria-selected={modus === x.key}
                onClick={() => {
                  setModus(x.key);
                  const cur = modelOf(key);
                  if (!cur || cur.kategori !== "video" || !modusOf(cur).includes(x.key)) {
                    const mm = MODELS.find((y) => y.kategori === "video" && modusOf(y).includes(x.key) && mulaiDari(tabel, setelan, y.key) != null);
                    if (mm) pilih(mm.key);
                  } else if (x.key === "teks") setVals((v) => { const n = { ...v }; delete n.gambar; return n; });
                }}
                className={`rounded-xl border px-3 py-2 text-left text-sm ${modus === x.key ? "border-brand bg-brand/20 font-semibold" : "border-line text-mute"}`}
              >
                {x.ikon} {x.label}
                <span className="block text-[11px] font-normal text-mute">{x.ket}</span>
              </button>
            ))}
          </div>
        )}
        {kat === "suara" && (
          <div className="card mt-4 p-4 text-sm">
            <div className="font-semibold">🎙️ Teks jadi suara, 20 bahasa</div>
            <p className="mt-1 text-xs text-mute">Pilih bahasa, dengarkan contoh tiap karakter, lalu tulis naskahnya. Bisa juga pakai suaramu sendiri lewat <b>Suara saya → Kloning suara</b>.</p>
            {(() => { const lb = labelHarga(tabel, setelan, "suara-ai"); return <div className="mt-2 text-xs font-semibold text-lime">{lb ? <>🪙 {lb.utama} <span className="font-normal text-lime/70">{lb.sub}</span></> : "Belum tersedia"}</div>; })()}
          </div>
        )}
        {kat !== "suara" && TIERS.map((t) => {
          const daftar = MODELS.filter((x) => x.kategori === kat && x.tier === t.key && (kat !== "video" || modusOf(x).includes(modus)));
          if (!daftar.length) return null;
          return (
            <div key={t.key} className="mt-4">
              <div className="mb-1.5 flex items-baseline gap-2"><span className="text-sm font-bold">{t.ikon} {t.label}</span><span className="text-[11px] text-mute">{t.ket}</span></div>
              <div className="grid gap-2 sm:grid-cols-2">
                {daftar.map((x) => {
                  const mulai = mulaiDari(tabel, setelan, x.key);
                  const lb = labelHarga(tabel, setelan, x.key);
                  return (
                    <button key={x.key} onClick={() => pilih(x.key)} disabled={mulai == null} className={`card p-4 text-left transition ${key === x.key ? "border-brand" : "hover:border-brand/50"} disabled:opacity-50`}>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-semibold">{x.nama}</span>
                        <span className="text-[11px] text-mute">{x.pembuat}</span>
                      </div>
                      <p className="mt-1 text-xs text-mute">{x.ringkas}</p>
                      {x.kategori === "video" && <div className="mt-1.5 flex gap-1">{modusOf(x).map((md) => <span key={md} className="rounded-full border border-line px-2 py-0.5 text-[10px] text-mute">{md === "teks" ? "✍️ Teks" : "🖼️ Foto"}</span>)}</div>}
                      <div className="mt-2 text-xs font-semibold text-lime">{mulai == null || !lb ? "Belum tersedia" : <>🪙 mulai {lb.utama}{lb.sub && <span className="ml-1 font-normal text-lime/70">{lb.sub}</span>}</>}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}

        <form onSubmit={go} className="card mt-4 space-y-4 p-5">
          <div className="font-semibold">{m.nama}</div>
          {m.params
            .filter((p) => p.type !== "gambar" || m.kategori !== "video" || modus === "foto")
            .map((p) => (
              <Field key={p.key} p={p.type === "gambar" && m.kategori === "video" && modus === "foto" ? { ...p, label: "Foto awal (wajib)", wajib: true } : p} v={vals[p.key]} set={(v) => setVals((o) => ({ ...o, [p.key]: v }))} />
            ))}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/60 pt-4">
            <div className="text-sm">
              <div className="text-mute">Biaya</div>
              <div className="text-xl font-bold">{harga ? `🪙 ${rp(harga.koin)}` : "–"}</div>
              {harga && <div className="text-xs text-mute">{rincianHarga(key, harga.koin, harga.satuan)}</div>}
            </div>
            <button disabled={busy || !harga || kurang || (m.kategori === "video" && modus === "foto" && !vals.gambar)} className="btn-primary">{busy ? "Memulai..." : "Buat Sekarang"}</button>
          </div>
          <div className="flex justify-between text-xs text-mute">
            <span>Saldo: 🪙 {rp(koin)}</span>
            {kurang && <Link href="/app/koin" className="font-semibold text-violet-300">Isi koin →</Link>}
          </div>
          {err && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{err}</p>}
          <p className="text-[11px] text-mute">Koin dipotong saat mulai dan dikembalikan otomatis kalau gagal. Nama model adalah merek dagang pemiliknya masing-masing; Axelon bukan mitra resmi mereka.</p>
        </form>
      </div>

      <div>
        <h2 className="font-semibold">Hasil kamu</h2>
        {!jobs.length && <p className="mt-3 text-sm text-mute">Belum ada. Hasil yang kamu buat akan muncul di sini.</p>}
        <div className="mt-3 space-y-3">
          {jobs.map((j) => (
            <HasilCard key={j.id} j={j} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Field({ p, v, set }: { p: Param; v: unknown; set: (v: unknown) => void }) {
  const [up, setUp] = useState<{ busy?: boolean; err?: string; preview?: string }>({});
  if (p.type === "suara") return <PilihSuara value={String(v ?? "")} onChange={(id) => set(id)} />;
  if (p.type === "teks")
    return (
      <label className="block text-sm">
        <span className="text-mute">{p.label}</span>
        <textarea value={String(v ?? "")} maxLength={p.max} onChange={(e) => set(e.target.value)} rows={p.rows ?? 3} className="input mt-1" placeholder={p.placeholder} />
      </label>
    );
  if (p.type === "pilih")
    return (
      <div className="text-sm">
        <div className="text-mute">{p.label}</div>
        <div className="mt-1 flex flex-wrap gap-2">
          {p.options.map((o) => (
            <button type="button" key={o.v} onClick={() => set(o.v)} className={`rounded-full border px-3 py-1 ${v === o.v ? "border-brand bg-brand/20" : "border-line"}`}>{o.l}</button>
          ))}
        </div>
      </div>
    );
  if (p.type === "saklar")
    return (
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={v === true} onChange={(e) => set(e.target.checked)} />
        <span>{p.label}</span>
      </label>
    );
  async function unggah(f: File | undefined) {
    if (!f) return;
    setUp({ busy: true });
    const fd = new FormData();
    fd.append("file", f);
    const r = await fetch("/api/studio/unggah", { method: "POST", body: fd }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (!r?.ok) return setUp({ err: j.error ?? "Gagal mengunggah." });
    setUp({ preview: URL.createObjectURL(f) });
    set(j.id);
  }
  return (
    <div className="text-sm">
      <div className="text-mute">{p.label}</div>
      <div className="mt-1 flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {up.preview && v ? <img src={up.preview} alt="" className="h-14 w-14 rounded-lg object-cover" /> : null}
        <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => unggah(e.target.files?.[0])} className="text-xs" />
        {!!v && <button type="button" onClick={() => { set(undefined); setUp({}); }} className="text-xs text-mute underline">hapus</button>}
      </div>
      {up.busy && <div className="text-xs text-mute">Mengunggah...</div>}
      {up.err && <div className="text-xs text-red-300">{up.err}</div>}
      {p.hint && <div className="text-xs text-mute">{p.hint}</div>}
    </div>
  );
}

function HasilCard({ j }: { j: JobPub }) {
  const jalan = j.status === "antri" || j.status === "jalan";
  return (
    <div className="card overflow-hidden">
      {j.status === "selesai" &&
        j.hasil.map((u) =>
          j.kategori === "video" ? (
            <video key={u} src={u} controls playsInline className="w-full bg-black" />
          ) : j.kategori === "suara" ? (
            <audio key={u} src={u} controls className="w-full p-3" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={u} src={u} alt={j.prompt} className="w-full" />
          ),
        )}
      <div className="flex items-start justify-between gap-3 p-3 text-xs">
        <div className="min-w-0">
          <div className="font-semibold">{j.nama} · 🪙 {rp(j.koin)}</div>
          <div className="truncate text-mute">{j.prompt}</div>
          {jalan && <div className="mt-1 text-amber-300">⏳ Sedang dibuat{j.kategori === "video" ? " (video bisa 1-5 menit)" : ""}...</div>}
          {j.status === "gagal" && <div className="mt-1 text-red-300">{j.error}</div>}
        </div>
        {j.status === "selesai" && j.hasil[0] && (
          <a href={`${j.hasil[0]}&unduh=1`} className="shrink-0 rounded-lg border border-line px-2 py-1">Unduh</a>
        )}
      </div>
    </div>
  );
}
