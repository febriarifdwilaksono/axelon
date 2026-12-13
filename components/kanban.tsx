"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export type Kartu = { id: number; title: string; kolom: string; jenis: string; hasil: string | null; biaya: number | null; catatan: string | null; agen?: string | null };
export type AgenKartu = { slug: string; nama: string; emoji: string; foto: string | null };
type Kolom = { key: string; label: string; ikon: string };

const IKON: Record<string, string> = { gambar: "🖼️", video: "🎞️", suara: "🎧", manual: "" };

/** Papan tugas: seret kartu antar kolom (laptop) atau pakai tombol panah (HP). */
export function Kanban({ pid, kolom, awal, agen = [] }: { pid: number; kolom: Kolom[]; awal: Kartu[]; agen?: AgenKartu[] }) {
  const router = useRouter();
  const [kartu, setKartu] = useState(awal);
  const [seret, setSeret] = useState<number | null>(null);
  const [atas, setAtas] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [jenis, setJenis] = useState("");
  const [oleh, setOleh] = useState("");
  const agenMap = new Map(agen.map((a) => [a.slug, a]));
  const [, mulai] = useTransition();
  const [awalRef, setAwalRef] = useState(awal);
  if (awalRef !== awal) { setAwalRef(awal); setKartu(awal); } // data server baru

  async function kirim(data: Record<string, string>) {
    const f = new FormData();
    for (const [k, v] of Object.entries({ ...data, json: "1" })) f.set(k, v);
    await fetch(`/api/proyek/${pid}/tugas`, { method: "POST", body: f });
    mulai(() => router.refresh());
  }
  function pindah(id: number, ke: string) {
    const k = kartu.find((x) => x.id === id);
    if (!k || k.kolom === ke) return;
    setKartu((l) => l.map((x) => (x.id === id ? { ...x, kolom: ke } : x)));
    void kirim({ aksi: "pindah", tid: String(id), kolom: ke });
  }
  const cari = q.trim().toLowerCase();
  const tampil = kartu.filter((x) => (!cari || x.title.toLowerCase().includes(cari)) && (!jenis || x.jenis === jenis) && (!oleh || (oleh === "-" ? !x.agen : x.agen === oleh)));

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari tugas…" aria-label="Cari tugas" className="input w-48 py-1.5 text-xs" />
        <select value={jenis} onChange={(e) => setJenis(e.target.value)} aria-label="Filter jenis" className="input w-auto py-1.5 text-xs">
          <option value="">Semua jenis</option>
          <option value="manual">Tugas kamu</option>
          <option value="gambar">Gambar</option>
          <option value="video">Video</option>
          <option value="suara">Suara</option>
        </select>
        {agen.length > 0 && (
          <select value={oleh} onChange={(e) => setOleh(e.target.value)} aria-label="Filter agen" className="input w-auto py-1.5 text-xs">
            <option value="">Semua agen</option>
            <option value="-">Tanpa agen</option>
            {agen.map((a) => <option key={a.slug} value={a.slug}>{a.emoji} {a.nama}</option>)}
          </select>
        )}
        <span className="text-xs text-mute">{tampil.length} tugas · seret kartu untuk pindah kolom</span>
      </div>
      <div className="-mx-4 mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-2 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
        {kolom.map((k, ki) => {
          const isi = tampil.filter((x) => x.kolom === k.key);
          return (
            <section
              key={k.key}
              onDragOver={(e) => { e.preventDefault(); setAtas(k.key); }}
              onDragLeave={() => setAtas((a) => (a === k.key ? null : a))}
              onDrop={(e) => { e.preventDefault(); setAtas(null); if (seret) pindah(seret, k.key); setSeret(null); }}
              className={`flex w-64 shrink-0 snap-start flex-col rounded-2xl border p-2 transition lg:w-auto ${atas === k.key ? "border-brand bg-brand/10" : "border-line/60 bg-white/[0.02]"}`}
            >
              <div className="flex items-center justify-between px-1.5 py-1">
                <span className="text-xs font-bold uppercase tracking-wide">{k.ikon} {k.label}</span>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px]">{isi.length}</span>
              </div>
              <div className="mt-1 min-h-16 flex-1 space-y-2">
                {isi.map((x) => (
                  <div key={x.id} draggable onDragStart={() => setSeret(x.id)} onDragEnd={() => setSeret(null)} className={`card cursor-grab p-2.5 active:cursor-grabbing ${seret === x.id ? "opacity-40" : ""}`}>
                    {x.hasil && x.jenis === "gambar" && <img src={`/api/proyek/${pid}/dok?path=${encodeURIComponent(x.hasil)}`} alt="" loading="lazy" draggable={false} className="mb-2 aspect-video w-full rounded-md object-cover" />}
                    <div className="flex items-start gap-1.5">
                      {IKON[x.jenis] && <span className="text-xs">{IKON[x.jenis]}</span>}
                      <Link href={`/app/proyek/${pid}?tab=tugas&t=${x.id}`} scroll={false} className={`min-w-0 flex-1 break-words text-sm hover:text-white ${x.kolom === "selesai" ? "text-mute line-through" : ""}`}>{x.title}</Link>
                    </div>
                    <div className="mt-2 flex items-center gap-1 text-[11px] text-mute">
                      {x.biaya ? <span className="rounded bg-lime/10 px-1.5 py-0.5 text-lime">🪙 {x.biaya.toLocaleString("id-ID")}</span> : null}
                      {x.catatan && <span title="Ada catatan">📝</span>}
                      {x.agen && (() => { const a = agenMap.get(x.agen); return a?.foto ? <img src={a.foto} alt="" title={a.nama} className="h-5 w-5 rounded-full object-cover" /> : <span title={a?.nama ?? x.agen} className="rounded bg-white/10 px-1">{a?.emoji ?? "🧑‍💼"} {a?.nama ?? x.agen}</span>; })()}
                      <span className="ml-auto flex gap-1">
                        {ki > 0 && <button onClick={() => pindah(x.id, kolom[ki - 1].key)} aria-label={`Pindah ke ${kolom[ki - 1].label}`} className="rounded border border-line px-1.5 hover:border-brand hover:text-white">←</button>}
                        {ki < kolom.length - 1 && <button onClick={() => pindah(x.id, kolom[ki + 1].key)} aria-label={`Pindah ke ${kolom[ki + 1].label}`} className="rounded border border-line px-1.5 hover:border-brand hover:text-white">→</button>}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <form
                className="mt-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  const el = e.currentTarget.elements.namedItem("judul") as HTMLInputElement;
                  const judul = el.value.trim();
                  if (!judul) return;
                  el.value = "";
                  void kirim({ aksi: "tambah", judul, kolom: k.key, ...(oleh && oleh !== "-" ? { agen: oleh } : {}) }); // filter agen aktif = langsung ditugaskan ke agen itu
                }}
              >
                <input name="judul" maxLength={200} placeholder="+ Tambah tugas" aria-label={`Tambah tugas di ${k.label}`} className="w-full rounded-lg border border-transparent bg-transparent px-2 py-1.5 text-xs outline-none placeholder:text-mute hover:border-line focus:border-brand focus:bg-ink" />
              </form>
            </section>
          );
        })}
      </div>
    </div>
  );
}
