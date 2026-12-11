"use client";
import { useState } from "react";

export function ConnectGuide({ url, nama = "Axelon", contoh = "Panggil karyawan Sari dari Axelon, buatkan 3 caption IG untuk kopi susu gula aren Rp18rb" }: { url: string; nama?: string; contoh?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="card p-6">
      <h2 className="text-xl font-bold">Pasang karyawan AI di Claude kamu</h2>
      <p className="mt-1 text-sm text-mute">
        Karyawan AI Axelon jalan di dalam Claude milikmu (claude.ai, Claude Desktop, atau Claude Code). Sekali pasang, tinggal ngobrol.
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <code className="rounded-lg bg-ink px-3 py-2 text-sm text-lime">{url}</code>
        <button
          className="btn-ghost py-2"
          onClick={() => {
            navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? "Tersalin ✓" : "Salin"}
        </button>
      </div>
      <ol className="mt-5 list-decimal space-y-2 pl-5 text-sm">
        <li>Buka Claude, masuk ke <b>Settings → Connectors</b>.</li>
        <li>Klik <b>Add custom connector</b>, isi nama <b>{nama}</b> dan tempel URL di atas.</li>
        <li>Klik <b>Connect</b>, masuk dengan akun Axelon ini, lalu klik <b>Izinkan</b>.</li>
        <li>
          Di chat baru, coba: <i>&quot;{contoh}&quot;</i>
        </li>
      </ol>
      <p className="mt-4 text-xs text-mute">
        Claude Code: <code className="text-white">claude mcp add --transport http {nama.toLowerCase().replace(/\s+/g, "-")} {url}</code>
      </p>
    </div>
  );
}
