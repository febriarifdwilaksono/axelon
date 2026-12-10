"use client";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function Consent({ email, clientId, scope }: { email: string; clientId: string; scope: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  let app = "Aplikasi AI";
  try {
    if (clientId.startsWith("http")) app = new URL(clientId).hostname;
  } catch {}

  async function answer(accept: boolean) {
    setBusy(true);
    setErr("");
    const res = await authClient.$fetch<{ redirect?: boolean; url?: string; redirect_uri?: string }>("/oauth2/consent", {
      method: "POST",
      body: { accept },
    });
    const url = res.data?.url ?? res.data?.redirect_uri;
    if (url) {
      window.location.href = url;
      return;
    }
    setBusy(false);
    setErr(res.error?.message || "Gagal memproses izin. Coba hubungkan ulang dari Claude.");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="card p-7">
        <h1 className="text-2xl font-bold">Hubungkan Axelon ke Claude</h1>
        <p className="mt-2 text-sm text-mute">
          <span className="text-white">{app}</span> minta akses ke akun Axelon <span className="text-white">{email}</span>.
        </p>
        <ul className="mt-5 space-y-2 text-sm">
          <li className="flex gap-2"><span className="text-lime">✓</span>Memakai karyawan AI sesuai paket kamu</li>
          <li className="flex gap-2"><span className="text-lime">✓</span>Membuat gambar AI dengan kuota harianmu</li>
          <li className="flex gap-2"><span className="text-lime">✓</span>Melihat nama, email, dan paket</li>
        </ul>
        {scope && <p className="mt-4 text-xs text-mute">Izin teknis: {scope}</p>}
        {err && <p className="mt-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{err}</p>}
        <div className="mt-6 flex gap-2">
          <button disabled={busy} onClick={() => answer(true)} className="btn-primary flex-1">Izinkan</button>
          <button disabled={busy} onClick={() => answer(false)} className="btn-ghost">Tolak</button>
        </div>
      </div>
    </div>
  );
}
