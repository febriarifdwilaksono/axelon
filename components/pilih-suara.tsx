"use client";
// Pemilih karakter suara: pilih bahasa → shortlist karakter (dengar contoh), cari di semua suara, atau pakai suara kloningan sendiri.
import { useEffect, useMemo, useRef, useState } from "react";
import { BAHASA, GAYA, SHORTLIST, ketSuara, suaraShortlist, type Gaya } from "@/lib/suara/daftar";

type Kartu = { id: string; nama: string; ket: string; pria: boolean | null; gaya: Gaya; src: string };
type Klon = { id: number; nama: string; bahasa: string; status: "menunggu" | "siap" | "ditolak"; voice_id: string | null; catatan: string | null; koin: number; created_at: string };
type Tab = "pilihan" | "semua" | "saya";
const rp = (n: number) => n.toLocaleString("id-ID");

// Satu pemutar untuk semua contoh suara.
let pemutar: HTMLAudioElement | null = null;
function useDengar() {
  const [main, setMain] = useState<string | null>(null);
  const [muat, setMuat] = useState<string | null>(null);
  useEffect(() => () => { pemutar?.pause(); }, []);
  function dengar(key: string, src: string) {
    if (!pemutar) pemutar = new Audio();
    if (main === key) { pemutar.pause(); setMain(null); return; }
    pemutar.pause();
    pemutar.src = src;
    setMuat(key);
    pemutar.onended = () => setMain(null);
    pemutar.onerror = () => { setMuat(null); setMain(null); };
    pemutar.play().then(() => { setMuat(null); setMain(key); }).catch(() => { setMuat(null); setMain(null); });
  }
  return { main, muat, dengar };
}

export function PilihSuara({ value, onChange, ringkas = false }: { value: string; onChange: (id: string, nama: string) => void; ringkas?: boolean }) {
  const awal = suaraShortlist(value);
  const [bahasa, setBahasa] = useState(awal?.bahasa ?? "id");
  const [tab, setTab] = useState<Tab>("pilihan");
  const [jk, setJk] = useState<"semua" | "pria" | "wanita">("semua");
  const [gaya, setGaya] = useState<Gaya | "semua">("semua");
  const [q, setQ] = useState("");
  const [hasil, setHasil] = useState<Kartu[] | null>(null);
  const [lagi, setLagi] = useState(false);
  const [cariBusy, setCariBusy] = useState(false);
  const [klon, setKlon] = useState<Klon[] | null>(null);
  const [hargaKlon, setHargaKlon] = useState(0);
  const [namaDipilih, setNamaDipilih] = useState(awal?.nama ?? "");
  const { main, muat, dengar } = useDengar();

  const pilihan: Kartu[] = useMemo(
    () => (SHORTLIST[bahasa] ?? []).map((s) => ({ id: s.id, nama: s.nama, ket: ketSuara(s), pria: s.pria, gaya: s.gaya, src: `/api/suara/pratinjau/${s.id}` })),
    [bahasa],
  );
  const saring = (xs: Kartu[]) => xs.filter((x) => (jk === "semua" || x.pria === (jk === "pria")) && (gaya === "semua" || x.gaya === gaya));

  async function muatKlon() {
    const r = await fetch("/api/suara/klon").then((x) => x.json()).catch(() => null);
    if (r?.klon) { setKlon(r.klon); setHargaKlon(r.harga ?? 0); }
  }
  useEffect(() => { void muatKlon(); }, []);
  useEffect(() => {
    if (!klon || namaDipilih) return;
    const k = klon.find((x) => x.voice_id === value);
    if (k) setNamaDipilih(k.nama);
  }, [klon, value, namaDipilih]);

  async function cari(offset = 0) {
    setCariBusy(true);
    const r = await fetch(`/api/suara/cari?bahasa=${bahasa}&q=${encodeURIComponent(q)}&offset=${offset}`).then((x) => x.json()).catch(() => null);
    setCariBusy(false);
    const xs: Kartu[] = (r?.suara ?? []).map((s: { id: string; nama: string; ket: string; pria: boolean | null; gaya: Gaya }) => ({ ...s, src: `/api/suara/pratinjau/${s.id}` }));
    setHasil((h) => (offset ? [...(h ?? []), ...xs] : xs));
    setLagi(!!r?.lagi);
  }
  useEffect(() => { if (tab === "semua") void cari(0); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [tab, bahasa]);

  function pilih(k: { id: string; nama: string }) {
    setNamaDipilih(k.nama);
    onChange(k.id, k.nama);
  }

  const siap = (klon ?? []).filter((k) => k.status === "siap" && k.voice_id);
  const dipilih = suaraShortlist(value);

  return (
    <div className="text-sm">
      {!ringkas && <div className="text-mute">Karakter suara</div>}
      <div className="mt-1 flex flex-wrap items-center gap-2 rounded-xl border border-brand/40 bg-brand/10 px-3 py-2">
        <span className="text-lg">🎙️</span>
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold">{namaDipilih || "Pilih suara di bawah"}</div>
          <div className="truncate text-[11px] text-mute">{dipilih ? `${BAHASA.find((b) => b.kode === dipilih.bahasa)?.nama} · ${ketSuara(dipilih)}` : siap.some((k) => k.voice_id === value) ? "Suara kloningan kamu" : "Dari pustaka suara"}</div>
        </div>
        {value && <button type="button" onClick={() => dengar(`pilih-${value}`, siap.find((k) => k.voice_id === value) ? `/api/suara/klon/${siap.find((k) => k.voice_id === value)!.id}/sampel` : `/api/suara/pratinjau/${value}`)} className="rounded-lg border border-line px-2 py-1 text-xs">{main === `pilih-${value}` ? "⏸ Stop" : "▶ Dengar"}</button>}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-1.5 text-xs text-mute">
          Bahasa
          <select value={bahasa} onChange={(e) => { setBahasa(e.target.value); setHasil(null); }} className="input w-auto py-1 text-sm" aria-label="Bahasa">
            {BAHASA.map((b) => <option key={b.kode} value={b.kode}>{b.bendera} {b.nama}</option>)}
          </select>
        </label>
        <div className="ml-auto flex rounded-xl border border-line p-0.5 text-xs" role="tablist" aria-label="Sumber suara">
          {([["pilihan", "⭐ Pilihan"], ["semua", "🔎 Semua suara"], ["saya", "🧬 Suara saya"]] as const).map(([k, l]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`rounded-lg px-2.5 py-1 ${tab === k ? "bg-white/10 font-semibold text-white" : "text-mute hover:text-white"}`}>{l}{k === "saya" && siap.length ? ` (${siap.length})` : ""}</button>
          ))}
        </div>
      </div>

      {tab !== "saya" && (
        <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
          {(["semua", "pria", "wanita"] as const).map((x) => (
            <button key={x} type="button" onClick={() => setJk(x)} className={`rounded-full border px-2.5 py-0.5 ${jk === x ? "border-brand bg-brand/20" : "border-line text-mute"}`}>{x === "semua" ? "Semua" : x === "pria" ? "👨 Pria" : "👩 Wanita"}</button>
          ))}
          <span className="mx-1 text-line">|</span>
          <button type="button" onClick={() => setGaya("semua")} className={`rounded-full border px-2.5 py-0.5 ${gaya === "semua" ? "border-brand bg-brand/20" : "border-line text-mute"}`}>Semua gaya</button>
          {(Object.keys(GAYA) as Gaya[]).filter((g) => g !== "x").map((g) => (
            <button key={g} type="button" onClick={() => setGaya(g)} className={`rounded-full border px-2.5 py-0.5 ${gaya === g ? "border-brand bg-brand/20" : "border-line text-mute"}`}>{GAYA[g].ikon} {GAYA[g].label}</button>
          ))}
        </div>
      )}

      {tab === "pilihan" && <Grid xs={saring(pilihan)} value={value} pilih={pilih} main={main} muat={muat} dengar={dengar} kosong="Tidak ada suara pilihan dengan filter ini. Coba ubah filter atau buka Semua suara." />}

      {tab === "semua" && (
        <div className="mt-2">
          {/* bukan <form>: komponen ini dipakai di dalam form Studio */}
          <div className="flex gap-2">
            <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void cari(0); } }} placeholder="Cari gaya, mis. iklan, berita, ceria, dongeng…" className="input py-1.5 text-sm" aria-label="Cari suara" />
            <button type="button" onClick={() => cari(0)} className="btn-ghost shrink-0 px-3 py-1.5 text-xs">{cariBusy ? "…" : "Cari"}</button>
          </div>
          {hasil == null ? <p className="mt-3 text-xs text-mute">Memuat suara…</p> : <Grid xs={saring(hasil)} value={value} pilih={pilih} main={main} muat={muat} dengar={dengar} kosong={cariBusy ? "Mencari…" : "Belum ketemu. Coba kata lain."} />}
          {lagi && <button type="button" disabled={cariBusy} onClick={() => cari(hasil?.length ?? 0)} className="btn-ghost mt-2 w-full py-1.5 text-xs">{cariBusy ? "Memuat…" : "Tampilkan lebih banyak"}</button>}
        </div>
      )}

      {tab === "saya" && <SuaraSaya klon={klon} harga={hargaKlon} value={value} pilih={pilih} main={main} muat={muat} dengar={dengar} muatUlang={muatKlon} bahasaAwal={bahasa} />}
    </div>
  );
}

function Grid({ xs, value, pilih, main, muat, dengar, kosong }: { xs: Kartu[]; value: string; pilih: (k: Kartu) => void; main: string | null; muat: string | null; dengar: (k: string, s: string) => void; kosong: string }) {
  if (!xs.length) return <p className="mt-3 text-xs text-mute">{kosong}</p>;
  return (
    <div className="mt-2 grid max-h-80 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
      {xs.map((x) => (
        <div key={x.id} className={`flex items-center gap-2 rounded-xl border px-2 py-1.5 ${value === x.id ? "border-brand bg-brand/15" : "border-line hover:border-brand/50"}`}>
          <button type="button" onClick={() => dengar(x.id, x.src)} aria-label={`Dengar contoh ${x.nama}`} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/10 text-xs hover:bg-white/20">
            {muat === x.id ? <span className="h-3 w-3 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : main === x.id ? "⏸" : "▶"}
          </button>
          <button type="button" onClick={() => pilih(x)} className="min-w-0 flex-1 text-left">
            <span className="block truncate text-[13px] font-semibold">{x.pria == null ? "" : x.pria ? "👨 " : "👩 "}{x.nama} {value === x.id && "✓"}</span>
            <span className="block truncate text-[10px] text-mute">{x.ket}</span>
          </button>
        </div>
      ))}
    </div>
  );
}

function SuaraSaya({ klon, harga, value, pilih, main, muat, dengar, muatUlang, bahasaAwal }: { klon: Klon[] | null; harga: number; value: string; pilih: (k: { id: string; nama: string }) => void; main: string | null; muat: string | null; dengar: (k: string, s: string) => void; muatUlang: () => Promise<void>; bahasaAwal: string }) {
  const [buka, setBuka] = useState(false);
  const [nama, setNama] = useState("");
  const [bahasa, setBahasa] = useState(bahasaAwal);
  const [berkas, setBerkas] = useState<Blob | null>(null);
  const [namaBerkas, setNamaBerkas] = useState("");
  const [setuju, setSetuju] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pesan, setPesan] = useState<{ ok?: string; err?: string }>({});
  const [rekam, setRekam] = useState<{ detik: number } | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const urlRef = useRef<string>("");
  const url = useMemo(() => { if (urlRef.current) URL.revokeObjectURL(urlRef.current); urlRef.current = berkas ? URL.createObjectURL(berkas) : ""; return urlRef.current; }, [berkas]);

  async function mulaiRekam() {
    setPesan({});
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const r = new MediaRecorder(s);
      const potong: Blob[] = [];
      r.ondataavailable = (e) => e.data.size && potong.push(e.data);
      r.onstop = () => { s.getTracks().forEach((t) => t.stop()); setBerkas(new Blob(potong, { type: r.mimeType })); setNamaBerkas("Rekaman langsung"); setRekam(null); };
      rec.current = r;
      r.start();
      let d = 0;
      setRekam({ detik: 0 });
      const t = setInterval(() => {
        d++;
        setRekam({ detik: d });
        if (d >= 15 || r.state !== "recording") { clearInterval(t); if (r.state === "recording") r.stop(); }
      }, 1000);
    } catch {
      setPesan({ err: "Mikrofon tidak bisa dipakai. Izinkan akses mikrofon di browser, atau unggah file rekaman." });
    }
  }

  async function kirim() {
    if (!berkas) return setPesan({ err: "Rekam atau unggah suaranya dulu." });
    setBusy(true);
    setPesan({});
    const fd = new FormData();
    fd.append("file", berkas, namaBerkas || "sampel");
    fd.append("nama", nama);
    fd.append("bahasa", bahasa);
    fd.append("setuju", setuju ? "1" : "0");
    const r = await fetch("/api/suara/klon", { method: "POST", body: fd }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    setBusy(false);
    if (!r?.ok) return setPesan({ err: j.error ?? "Gagal mengirim." });
    setPesan({ ok: `Terkirim (${j.detik} detik suara). Suara kamu sedang dibuat, biasanya selesai dalam 1×24 jam. Nanti muncul di sini dan bisa langsung dipilih.` });
    setBerkas(null); setNama(""); setSetuju(false); setBuka(false);
    await muatUlang();
  }

  async function hapus(k: Klon) {
    if (!window.confirm(`Hapus suara "${k.nama}"?${k.status === "menunggu" ? " Koin dikembalikan." : ""}`)) return;
    await fetch(`/api/suara/klon/${k.id}`, { method: "DELETE" }).catch(() => null);
    await muatUlang();
  }

  return (
    <div className="mt-2 space-y-2">
      {klon == null ? <p className="text-xs text-mute">Memuat…</p> : !klon.length && !buka ? (
        <div className="rounded-xl border border-dashed border-line p-4 text-center text-xs text-mute">
          <div className="text-2xl">🧬</div>
          <p className="mt-1">Buat suara AI yang mirip suaramu sendiri: cukup rekam 5–10 detik bicara jelas.</p>
        </div>
      ) : (
        <div className="space-y-1.5">
          {klon.map((k) => (
            <div key={k.id} className={`flex items-center gap-2 rounded-xl border px-2 py-1.5 ${value && value === k.voice_id ? "border-brand bg-brand/15" : "border-line"}`}>
              <button type="button" onClick={() => dengar(`klon-${k.id}`, `/api/suara/klon/${k.id}/sampel`)} aria-label={`Dengar sampel ${k.nama}`} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/10 text-xs">{muat === `klon-${k.id}` ? "…" : main === `klon-${k.id}` ? "⏸" : "▶"}</button>
              <button type="button" disabled={k.status !== "siap"} onClick={() => k.voice_id && pilih({ id: k.voice_id, nama: k.nama })} className="min-w-0 flex-1 text-left disabled:cursor-default">
                <span className="block truncate text-[13px] font-semibold">{k.nama} {value && value === k.voice_id && "✓"}</span>
                <span className={`block text-[10px] ${k.status === "siap" ? "text-lime" : k.status === "ditolak" ? "text-red-300" : "text-amber-300"}`}>
                  {k.status === "siap" ? "✅ Siap dipakai, klik untuk memilih" : k.status === "ditolak" ? `✕ Ditolak: ${k.catatan ?? ""} (koin dikembalikan)` : "⏳ Sedang dibuat, biasanya < 1×24 jam"}
                </span>
              </button>
              <button type="button" onClick={() => hapus(k)} className="text-[10px] text-mute underline">hapus</button>
            </div>
          ))}
        </div>
      )}

      {!buka ? (
        <button type="button" onClick={() => setBuka(true)} className="btn-ghost w-full py-2 text-xs">+ Kloning suara baru{harga ? ` · 🪙 ${rp(harga)}` : " · gratis"}</button>
      ) : (
        <div className="space-y-2 rounded-xl border border-line bg-white/[0.02] p-3" data-form="kloning">
          <div className="text-xs font-semibold">🧬 Kloning suara baru</div>
          <ol className="list-decimal space-y-0.5 pl-4 text-[11px] text-mute">
            <li>Rekam di tempat sepi, tanpa musik atau gema.</li>
            <li>Bicara jelas dan natural 5–10 detik (satu orang saja).</li>
            <li>Hasilnya dipakai untuk membacakan teks apa pun dengan suara itu.</li>
          </ol>
          <div className="grid gap-2 sm:grid-cols-2">
            <input value={nama} onChange={(e) => setNama(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} maxLength={40} placeholder="Nama suara, mis. Suara Andi" className="input py-1.5 text-sm" aria-label="Nama suara" />
            <select value={bahasa} onChange={(e) => setBahasa(e.target.value)} className="input py-1.5 text-sm" aria-label="Bahasa di rekaman">
              {BAHASA.map((b) => <option key={b.kode} value={b.kode}>Rekaman: {b.bendera} {b.nama}</option>)}
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {rekam ? (
              <button type="button" onClick={() => rec.current?.stop()} className="rounded-xl border border-red-400/60 bg-red-500/15 px-3 py-1.5 text-xs font-semibold text-red-200">⏹ Berhenti ({rekam.detik}/15 dtk)</button>
            ) : (
              <button type="button" onClick={mulaiRekam} className="rounded-xl border border-line px-3 py-1.5 text-xs font-semibold hover:border-brand">🎙️ Rekam langsung</button>
            )}
            <label className="cursor-pointer rounded-xl border border-line px-3 py-1.5 text-xs font-semibold hover:border-brand">
              📁 Unggah file
              <input type="file" accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setBerkas(f); setNamaBerkas(f.name); } }} />
            </label>
            {berkas && <span className="text-[11px] text-mute">{namaBerkas}</span>}
          </div>
          {url && <audio src={url} controls className="h-9 w-full" />}
          <label className="flex items-start gap-2 text-[11px] text-mute">
            <input type="checkbox" checked={setuju} onChange={(e) => setSetuju(e.target.checked)} className="mt-0.5" />
            <span>Ini suara saya sendiri, atau saya punya izin tertulis dari pemilik suara. Saya tidak akan memakainya untuk menipu atau meniru tokoh publik.</span>
          </label>
          <div className="flex items-center justify-between gap-2">
            <button type="button" onClick={() => setBuka(false)} className="text-xs text-mute underline">Batal</button>
            <button type="button" onClick={kirim} disabled={busy || !berkas || !setuju || nama.trim().length < 2} className="btn-primary px-4 py-1.5 text-xs">{busy ? "Mengirim…" : `Buat suara${harga ? ` · 🪙 ${rp(harga)}` : ""}`}</button>
          </div>
        </div>
      )}
      {pesan.ok && <p className="rounded-lg bg-lime/10 px-3 py-2 text-xs text-lime">{pesan.ok}</p>}
      {pesan.err && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-300">{pesan.err}</p>}
    </div>
  );
}
