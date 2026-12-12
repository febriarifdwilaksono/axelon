import { redirect } from "next/navigation";
import { getUser } from "@/lib/session";
import { getProfil, PROFIL_FIELDS } from "@/lib/profil";
import { daftarPerangkat, MAX_PERANGKAT } from "@/lib/perangkat";
import { statusKunci } from "@/lib/tiktok-suara";

export const metadata = { title: "Profil Bisnis" };
export const dynamic = "force-dynamic";

export default async function ProfilPage({ searchParams }: { searchParams: Promise<{ ok?: string; keluar?: string; suara?: string; p?: string }> }) {
  const user = await getUser();
  if (!user) redirect("/masuk?next=/app/profil");
  const [p, sp, devs, kunci] = await Promise.all([getProfil(user.id), searchParams, daftarPerangkat(user.id), statusKunci(user.id)]);
  return (
    <div className="mx-auto max-w-2xl px-4 py-8 lg:px-8">
      <h1 className="text-2xl font-extrabold">Profil Bisnis</h1>
      <p className="mt-2 text-sm text-mute">Isi sekali, dipakai semua karyawan AI di setiap proyek. Makin lengkap, hasilnya makin pas dan tidak perlu diulang di tiap brief.</p>
      {sp.ok && <div className="card mt-4 border-brand/40 p-3 text-sm">Profil tersimpan.</div>}
      <form action="/api/profil" method="post" className="mt-6 space-y-4">
        {PROFIL_FIELDS.map((f) => (
          <label key={f.key} className="block">
            <span className="text-sm font-semibold">{f.label}</span>
            <textarea name={f.key} defaultValue={p[f.key] ?? ""} placeholder={f.hint} rows={f.key === "produk" || f.key === "target" || f.key === "fakta" ? 3 : 1} className="input mt-1 w-full" />
          </label>
        ))}
        <button className="btn-primary w-full">Simpan profil</button>
      </form>

      <section id="suara" className="mt-12">
        <h2 className="text-xl font-extrabold">Suara AI untuk video (opsional)</h2>
        <p className="mt-2 text-sm text-mute">
          Voice over video TikTok bisa: rekam suara sendiri, pakai teks-ke-suara bawaan aplikasi TikTok saat upload (gratis), atau suara AI di bawah ini.
          Pakai kunci API milik sendiri = tanpa koin; biaya dibayar langsung ke Google/ElevenLabs. Kunci disimpan terenkripsi dan tidak pernah ditampilkan lagi.
          Jangan pernah mengirim kunci lewat chat.
        </p>
        {sp.suara && <div className="card mt-4 border-brand/40 p-3 text-sm">{PESAN_SUARA[sp.suara] ?? "Selesai."}{sp.suara === "salah" && sp.p === "google" ? " Google: API key diawali AIza..., atau tempel JSON akun layanan." : ""}</div>}
        {(
          [
            ["google", "Google Chirp 3 HD", "30 suara bahasa Indonesia (16 pria, 14 wanita). Buat API key di Google Cloud Console, aktifkan Cloud Text-to-Speech API. Ada kuota gratis bulanan dari Google.", "AIza... atau JSON akun layanan"],
            ["elevenlabs", "ElevenLabs", "Suara paling ekspresif. Wajib paket berbayar (Starter ke atas): paket gratis ElevenLabs tidak boleh untuk konten komersial. Pakai hanya suara yang kamu berhak pakai.", "sk_..."],
          ] as const
        ).map(([id, nama, info, ph]) => (
          <div key={id} className="card mt-4 p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="font-semibold">{nama}</div>
              <div className="text-xs text-mute">
                {kunci[id].milik ? `Kunci kamu tersimpan (${kunci[id].milik})` : kunci[id].platform ? "Pakai kunci Axelon (bayar koin)" : "Belum ada kunci"}
              </div>
            </div>
            <p className="mt-1 text-xs text-mute">{info}</p>
            <form action="/api/profil/suara" method="post" className="mt-3 flex gap-2">
              <input type="hidden" name="penyedia" value={id} />
              <input type="password" name="kunci" autoComplete="off" placeholder={ph} className="input w-full" />
              <button className="btn-primary shrink-0">Simpan</button>
            </form>
            {kunci[id].milik && (
              <form action="/api/profil/suara" method="post" className="mt-2">
                <input type="hidden" name="penyedia" value={id} />
                <input type="hidden" name="hapus" value="1" />
                <button className="btn-ghost text-xs">Hapus kunci</button>
              </form>
            )}
          </div>
        ))}
      </section>

      <section id="perangkat" className="mt-12">
        <h2 className="text-xl font-extrabold">Perangkat aktif</h2>
        <p className="mt-2 text-sm text-mute">
          Satu akun bisa login di {MAX_PERANGKAT} perangkat sekaligus. Kalau login di perangkat baru, login paling lama otomatis keluar, termasuk konektor Claude/ChatGPT yang disambungkan dari perangkat itu. Akun tidak untuk dipakai bersama.
        </p>
        {sp.keluar && <div className="card mt-4 border-brand/40 p-3 text-sm">Perangkat sudah dikeluarkan.</div>}
        <ul className="mt-4 space-y-2">
          {devs.map((d) => (
            <li key={d.id} className="card flex items-center justify-between gap-3 p-3 text-sm">
              <div className="min-w-0">
                <div className="font-semibold">
                  {namaPerangkat(d.userAgent)}
                  {d.id === user.sessionId && <span className="ml-2 text-xs text-brand">(perangkat ini)</span>}
                </div>
                <div className="truncate text-xs text-mute">
                  Login {new Date(d.createdAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short" })}
                  {d.konektor.length ? ` · Konektor: ${d.konektor.join(", ")}` : ""}
                </div>
              </div>
              {d.id !== user.sessionId && (
                <form action="/api/perangkat" method="post">
                  <input type="hidden" name="id" value={d.id} />
                  <button className="btn-ghost text-xs">Keluarkan</button>
                </form>
              )}
            </li>
          ))}
        </ul>
        {devs.length > 1 && (
          <form action="/api/perangkat" method="post" className="mt-3">
            <input type="hidden" name="semua" value="1" />
            <button className="btn-ghost w-full text-sm">Keluarkan semua perangkat lain</button>
          </form>
        )}
      </section>
    </div>
  );
}

const PESAN_SUARA: Record<string, string> = {
  ok: "Kunci suara tersimpan (terenkripsi).",
  hapus: "Kunci suara dihapus.",
  kosong: "Kunci masih kosong.",
  salah: "Bentuk kunci tidak dikenali, belum disimpan.",
  batas: "Terlalu sering mencoba. Tunggu 5 menit.",
};

function namaPerangkat(ua: string | null) {
  if (!ua) return "Perangkat";
  const os = /android/i.test(ua) ? "Android" : /iphone|ipad/i.test(ua) ? "iPhone/iPad" : /windows/i.test(ua) ? "Windows" : /mac os/i.test(ua) ? "Mac" : /linux/i.test(ua) ? "Linux" : "";
  const br = /edg\//i.test(ua) ? "Edge" : /chrome\//i.test(ua) ? "Chrome" : /firefox\//i.test(ua) ? "Firefox" : /safari\//i.test(ua) ? "Safari" : "";
  return [br, os].filter(Boolean).join(" di ") || "Perangkat";
}
