"use client";
import { useState } from "react";

export function ConnectGuideChatGPT({ url, nama = "Axelon", contoh }: { url: string; nama?: string; contoh: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="card p-6">
      <h2 className="text-xl font-bold">Pasang karyawan AI di ChatGPT kamu</h2>
      <p className="mt-1 text-sm text-mute">
        Bisa juga dipakai dari ChatGPT (paket berbayar, mis. Plus, Pro, atau Business). Sekali pasang, tinggal panggil dari chat.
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
      <button
        className="btn-primary mt-4"
        onClick={() => {
          navigator.clipboard.writeText(url).catch(() => {});
          setCopied(true);
          window.open("https://chatgpt.com/plugins", "_blank", "noopener,noreferrer");
        }}
      >
        Salin URL &amp; buka ChatGPT ↗
      </button>
      <ol className="mt-5 list-decimal space-y-2 pl-5 text-sm">
        <li>
          Klik tombol di atas (URL langsung tersalin), atau buka ChatGPT, klik menu <b>Plugin</b> (atau <b>Apps</b>) di samping, lalu <b>Tambahkan → Tambahkan server MCP kustom</b>.
        </li>
        <li>
          Isi nama <b>{nama}</b>, tempel URL (Ctrl+V), biarkan autentikasi <b>OAuth</b>, centang <b>Saya mengerti</b>, lalu klik <b>Buat sebagai plugin</b>.
        </li>
        <li>
          Klik <b>Lanjutkan {nama}</b>, masuk dengan akun Axelon ini, lalu klik <b>Izinkan</b>.
        </li>
        <li>
          Di chat baru, ketik <b>@{nama}</b> lalu coba: <i>&quot;{contoh}&quot;</i>
        </li>
      </ol>
      <p className="mt-4 text-xs text-mute">
        Menu tambah server MCP belum muncul? Nyalakan <b>Developer mode</b> di Settings → Apps &amp; Connectors → Advanced. Di akun
        Business/Enterprise, admin workspace mungkin perlu mengizinkannya dulu.
      </p>
    </div>
  );
}
