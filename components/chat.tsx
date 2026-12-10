"use client";
import { useEffect, useRef, useState } from "react";

type Msg = { role: "user" | "assistant"; content: string };
type AgentInfo = { slug: string; name: string; intro: string; starters: string[] };

export function Chat({ agent, enabled }: { agent: AgentInfo; enabled: boolean }) {
  const key = `axelon-chat-${agent.slug}`;
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved) setMsgs(JSON.parse(saved));
    } catch {}
  }, [key]);
  useEffect(() => {
    if (!busy) localStorage.setItem(key, JSON.stringify(msgs.slice(-40)));
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, busy, key]);

  async function send(text: string) {
    if (!text.trim() || busy) return;
    setErr("");
    const next: Msg[] = [...msgs, { role: "user", content: text.trim() }];
    setMsgs([...next, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ agent: agent.slug, messages: next }),
      });
      if (!res.ok || !res.body) {
        const j = await res.json().catch(() => ({ error: "Terjadi kesalahan." }));
        setErr(j.error ?? "Terjadi kesalahan.");
        setMsgs(next.slice(0, -1));
        setInput(text);
        return;
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setMsgs([...next, { role: "assistant", content: acc }]);
      }
    } catch {
      setErr("Koneksi terputus. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-6">
      <div className="card min-h-[50vh] space-y-4 p-4">
        {msgs.length === 0 && (
          <div className="p-2">
            <p className="text-mute">{agent.intro}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {agent.starters.map((s) => (
                <button key={s} disabled={!enabled} onClick={() => send(s)} className="rounded-full border border-line px-3 py-1.5 text-left text-sm hover:border-brand">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex"}>
            <div className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${m.role === "user" ? "bg-brand text-white" : "bg-white/5"}`}>
              {m.content || (busy && i === msgs.length - 1 ? <span className="animate-pulse text-mute">{agent.name} sedang mengetik...</span> : "")}
              {m.role === "assistant" && m.content && !(busy && i === msgs.length - 1) && (
                <button onClick={() => navigator.clipboard.writeText(m.content)} className="mt-2 block text-xs text-mute hover:text-white">
                  Salin
                </button>
              )}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      {err && <p className="mt-3 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{err}</p>}
      {!enabled && <p className="mt-3 text-sm text-amber-300">Karyawan AI sedang disiapkan dan akan segera aktif.</p>}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="mt-3 flex gap-2"
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          rows={2}
          disabled={!enabled}
          placeholder={`Tulis pesan ke ${agent.name}...`}
          className="input resize-none"
        />
        <button disabled={busy || !enabled || !input.trim()} className="btn-primary">Kirim</button>
      </form>
      {msgs.length > 0 && (
        <button onClick={() => { setMsgs([]); localStorage.removeItem(key); }} className="mt-2 text-xs text-mute hover:text-white">
          Mulai obrolan baru
        </button>
      )}
    </div>
  );
}
