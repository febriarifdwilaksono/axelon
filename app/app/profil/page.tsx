import { redirect } from "next/navigation";
import { getUser } from "@/lib/session";
import { getProfil, PROFIL_FIELDS } from "@/lib/profil";

export const metadata = { title: "Profil Bisnis" };
export const dynamic = "force-dynamic";

export default async function ProfilPage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const user = await getUser();
  if (!user) redirect("/masuk?next=/app/profil");
  const [p, sp] = await Promise.all([getProfil(user.id), searchParams]);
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
    </div>
  );
}
