"use client";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

// Ganti kata sandi akun (akun yang daftar pakai email & sandi).
export function GantiSandi() {
  const [pesan, setPesan] = useState<{ ok: boolean; teks: string } | null>(null);
  const [sibuk, setSibuk] = useState(false);
  const [siap, setSiap] = useState(false); // tombol aktif setelah JS jalan, supaya sandi tidak pernah terkirim lewat URL
  useEffect(() => setSiap(true), []);
  return (
    <form
      method="post"
      action="#"
      className="space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const lama = String(f.get("lama") ?? "");
        const baru = String(f.get("baru") ?? "");
        if (baru.length < 8) return setPesan({ ok: false, teks: "Sandi baru minimal 8 karakter." });
        if (baru !== String(f.get("ulang") ?? "")) return setPesan({ ok: false, teks: "Ulangi sandi baru belum sama." });
        setSibuk(true);
        const r = await authClient.changePassword({ currentPassword: lama, newPassword: baru, revokeOtherSessions: f.get("keluar") === "on" });
        setSibuk(false);
        if (r.error) setPesan({ ok: false, teks: r.error.message?.toLowerCase().includes("password") ? "Sandi lama salah, atau akun ini masuk lewat Google (tanpa sandi)." : "Gagal mengganti sandi. Coba lagi." });
        else {
          setPesan({ ok: true, teks: "Sandi sudah diganti." });
          e.currentTarget?.reset();
        }
      }}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <input name="lama" type="password" required autoComplete="current-password" placeholder="Sandi lama" aria-label="Sandi lama" className="input" />
        <input name="baru" type="password" required autoComplete="new-password" placeholder="Sandi baru (min. 8)" aria-label="Sandi baru" className="input" />
        <input name="ulang" type="password" required autoComplete="new-password" placeholder="Ulangi sandi baru" aria-label="Ulangi sandi baru" className="input" />
      </div>
      <label className="flex items-center gap-2 text-xs text-mute"><input type="checkbox" name="keluar" defaultChecked /> Keluarkan perangkat lain setelah ganti sandi</label>
      <div className="flex items-center gap-3">
        <button disabled={sibuk || !siap} className="btn-primary">{sibuk ? "Menyimpan…" : "Ganti sandi"}</button>
        {pesan && <span className={`text-sm ${pesan.ok ? "text-lime" : "text-red-300"}`}>{pesan.teks}</span>}
      </div>
    </form>
  );
}
