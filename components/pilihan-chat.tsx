"use client";
// Kartu jawaban pilihan untuk pertanyaan agen berformat "1. Pertanyaan?" + "A. opsi" ... (aturan owner: bertanya pakai pilihan).
import { useMemo, useState } from "react";

export type Soal = { no: number; tanya: string; opsi: { huruf: string; teks: string; ket: string }[] };

const RE_SOAL = /^\s*(?:\*\*)?(\d{1,2})[.)]\s+(.+?)(?:\*\*)?\s*$/;
const RE_OPSI = /^\s*(?:[-*•]\s*)?(?:\*\*)?([A-Ea-e])[.)]\s*(?:\*\*)?\s+(.+?)\s*$/;

/** Ambil pertanyaan pilihan dari teks jawaban agen. Hanya pertanyaan dengan ≥ 2 opsi yang dipakai. */
export function bacaPilihan(teks: string): Soal[] {
  const out: Soal[] = [];
  let cur: Soal | null = null;
  for (const baris of teks.split("\n")) {
    const o = baris.match(RE_OPSI);
    if (o) {
      if (!cur) { cur = { no: 1, tanya: "Pilih salah satu", opsi: [] }; out.push(cur); }
      const isi = o[2].replace(/\*\*/g, "");
      if (/^lainnya\b/i.test(isi)) continue; // diganti kolom isian sendiri
      const [t, ...k] = isi.split(/\s+[—–-]\s+|\s+\(/);
      cur.opsi.push({ huruf: o[1].toUpperCase(), teks: t.trim(), ket: k.join(" ").replace(/\)$/, "").trim() });
      continue;
    }
    const q = baris.match(RE_SOAL);
    if (q) { cur = { no: Number(q[1]), tanya: q[2].replace(/\*\*/g, ""), opsi: [] }; out.push(cur); }
  }
  return out.filter((s) => s.opsi.length >= 2).slice(0, 6);
}

export function KartuPilihan({ soal, kirim, nonaktif }: { soal: Soal[]; kirim: (teks: string) => void; nonaktif?: boolean }) {
  const [jawab, setJawab] = useState<Record<number, string>>({});
  const [lain, setLain] = useState<Record<number, string>>({});
  const [i, setI] = useState(0);
  const s = soal[i];
  const selesai = useMemo(() => soal.every((x) => jawab[x.no] || lain[x.no]?.trim()), [soal, jawab, lain]);
  if (!s) return null;

  function pilih(h: string) {
    setJawab((j) => ({ ...j, [s.no]: h }));
    setLain((l) => ({ ...l, [s.no]: "" }));
    if (i < soal.length - 1) setTimeout(() => setI(i + 1), 150);
  }
  function susun() {
    return soal
      .map((x) => {
        const l = lain[x.no]?.trim();
        if (l) return `${x.no}. ${l}`;
        const o = x.opsi.find((y) => y.huruf === jawab[x.no]);
        return o ? `${x.no}${o.huruf} (${o.teks})` : `${x.no}. lewati`;
      })
      .join("\n");
  }

  return (
    <div className="card mt-2 overflow-hidden border-brand/50 text-left">
      <div className="flex items-center justify-between gap-2 border-b border-line/60 px-4 py-2.5">
        <div className="text-sm font-semibold">{s.tanya}</div>
        {soal.length > 1 && (
          <div className="flex shrink-0 items-center gap-1 text-xs text-mute">
            <button type="button" disabled={i === 0} onClick={() => setI(i - 1)} aria-label="Pertanyaan sebelumnya" className="px-1 disabled:opacity-30">‹</button>
            {i + 1} dari {soal.length}
            <button type="button" disabled={i === soal.length - 1} onClick={() => setI(i + 1)} aria-label="Pertanyaan berikutnya" className="px-1 disabled:opacity-30">›</button>
          </div>
        )}
      </div>
      <div className="divide-y divide-line/50">
        {s.opsi.map((o) => (
          <button key={o.huruf} type="button" disabled={nonaktif} onClick={() => pilih(o.huruf)} className={`flex w-full items-start gap-3 px-4 py-2.5 text-left text-sm transition hover:bg-white/5 ${jawab[s.no] === o.huruf ? "bg-brand/15" : ""}`}>
            <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border text-xs ${jawab[s.no] === o.huruf ? "border-brand bg-brand text-white" : "border-line text-mute"}`}>{o.huruf}</span>
            <span className="min-w-0"><span className="block font-medium">{o.teks}</span>{o.ket && <span className="block text-xs text-mute">{o.ket}</span>}</span>
          </button>
        ))}
        <div className="flex items-center gap-3 px-4 py-2">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line text-xs text-mute">✎</span>
          <input value={lain[s.no] ?? ""} onChange={(e) => { const v = e.target.value; setLain((l) => ({ ...l, [s.no]: v })); if (v) setJawab((j) => { const n = { ...j }; delete n[s.no]; return n; }); }} placeholder="Lainnya, tulis sendiri" aria-label="Jawaban lain" className="flex-1 bg-transparent text-sm outline-none placeholder:text-mute" />
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-line/60 bg-white/[0.02] px-4 py-2">
        <span className="text-[11px] text-mute">{Object.keys(jawab).length + Object.values(lain).filter((v) => v.trim()).length}/{soal.length} terjawab</span>
        <button type="button" disabled={nonaktif || !selesai} onClick={() => kirim(susun())} className="btn-primary px-3 py-1.5 text-xs disabled:opacity-40">Kirim jawaban</button>
      </div>
    </div>
  );
}
