"use client";
import { KartuPilihan, bacaPilihan } from "@/components/pilihan-chat";
import { useRef, useState } from "react";

type Agen = { slug: string; name: string; role: string; emoji: string; intro: string; starters: string[] };
type Msg = { role: "user" | "assistant"; content: string };

export function ChatAgen({ agen, aktif, saldoAwal, min }: { agen: Agen[]; aktif: boolean; saldoAwal: number; min: number }) {
  const [slug, setSlug] = useState(agen[0].slug);
  const [pesan, setPesan] = useState<Msg[]>([]);
  const [teks, setTeks] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [saldo, setSaldo] = useState(saldoAwal);
  const [terakhir, setTerakhir] = useState<number | null>(null);
  const bawah = useRef<HTMLDivElement>(null);
  const a = agen.find((x) => x.slug === slug)!;

  function ganti(s: string) {
    setSlug(s);
    setPesan([]);
    setErr("");
    setTerakhir(null);
  }

  async function kirim(isi: string) {
    const t = isi.trim();
    if (!t || busy) return;
    const baru: Msg[] = [...pesan, { role: "user", content: t }];
    setPesan(baru);
    setTeks("");
    setErr("");
    setBusy(true);
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ agen: slug, pesan: baru }),
    }).catch(() => null);
    setBusy(false);
    const j = res ? await res.json().catch(() => ({})) : {};
    if (!res || !res.ok) {
      setErr(j.error ?? "Gagal terhubung, coba lagi.");
      return;
    }
    setPesan([...baru, { role: "assistant", content: j.jawaban }]);
    setSaldo(j.saldo);
    setTerakhir(j.koin);
    setTimeout(() => bawah.current?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  return (
    <div className="mt-6 grid gap-4 md:grid-cols-[220px_1fr]">
      <div className="card flex gap-2 overflow-x-auto p-2 md:flex-col md:overflow-visible">
        {agen.map((x) => (
          <button key={x.slug} onClick={() => ganti(x.slug)} className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-left text-sm ${x.slug === slug ? "bg-brand/20" : "hover:bg-panel"}`}>
            <span className="text-lg">{x.emoji}</span>
            <span><b>{x.name}</b><br /><span className="text-xs text-mute">{x.role}</span></span>
          </button>
        ))}
      </div>
      <div className="card flex min-h-[28rem] flex-col p-4">
        <div className="flex items-center justify-between border-b border-line pb-3 text-sm">
          <span><b>{a.emoji} {a.name}</b> <span className="text-mute">· {a.role}</span></span>
          <span className="text-mute">Saldo {saldo.toLocaleString("id-ID")} koin</span>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto py-4">
          {pesan.length === 0 && (
            <div className="text-sm text-mute">
              <p>{a.intro}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {a.starters.map((s) => (
                  <button key={s} disabled={!aktif || busy} onClick={() => kirim(s)} className="rounded-full border border-line px-3 py-1 text-left hover:border-brand">{s}</button>
                ))}
              </div>
            </div>
          )}
          {pesan.map((m, i) => (
            <div key={i} className={m.role === "user" ? "text-right" : ""}>
              <div className={`inline-block max-w-[90%] whitespace-pre-wrap rounded-2xl px-4 py-2 text-left text-sm ${m.role === "user" ? "bg-brand/20" : "bg-panel"}`}>{m.content}</div>
            </div>
          ))}
          {(() => {
            const akhir = pesan[pesan.length - 1];
            const soal = akhir?.role === "assistant" && !busy ? bacaPilihan(akhir.content) : [];
            return soal.length ? <KartuPilihan key={pesan.length} soal={soal} nonaktif={!aktif || busy} kirim={(t) => void kirim(t)} /> : null;
          })()}
          {busy && <p className="text-sm text-mute">{a.name} sedang menulis...</p>}
          <div ref={bawah} />
        </div>
        {err && <p className="mb-2 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{err}</p>}
        {!aktif && <p className="mb-2 text-sm text-amber-300">Chat agen sedang disiapkan dan akan segera aktif.</p>}
        <form onSubmit={(e) => { e.preventDefault(); void kirim(teks); }} className="flex gap-2">
          <textarea value={teks} onChange={(e) => setTeks(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void kirim(teks); } }} rows={2} className="input flex-1" placeholder={`Tulis pesan untuk ${a.name}...`} disabled={!aktif} />
          <button disabled={!aktif || busy || !teks.trim()} className="btn-primary self-end">Kirim</button>
        </form>
        <p className="mt-2 text-xs text-mute">Tiap balasan memotong koin sesuai panjangnya (minimal {min} koin){terakhir != null ? `; balasan terakhir ${terakhir} koin` : ""}. Obrolan tidak disimpan di server.</p>
      </div>
    </div>
  );
}
