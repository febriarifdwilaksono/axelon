import { requireUser } from "@/lib/session";
import { saldo } from "@/lib/koin";
import { publikJob, riwayatJob, setelanHarga, tabelHarga } from "@/lib/studio/server";
import { Studio } from "@/components/studio";

export const metadata = { title: "Studio AI" };
export const dynamic = "force-dynamic";

export default async function StudioPage({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const user = await requireUser();
  const [{ m }, t, s, koin, jobs] = await Promise.all([searchParams, tabelHarga(), setelanHarga(), saldo(user.id), riwayatJob(user.id)]);
  const { infoKurs: _k, ...setelan } = s;
  void _k;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 lg:px-8">
      <h1 className="mt-4 text-2xl font-bold">Studio AI</h1>
      <p className="text-sm text-mute">Pilih model AI sesuai kebutuhan: gambar, video, atau suara. Bayar pakai koin sesuai pemakaian, tanpa langganan.</p>
      <Studio tabel={t} setelan={setelan} koinAwal={koin} jobsAwal={jobs.map((j) => JSON.parse(JSON.stringify(publikJob(j))))} pilihAwal={m} />
    </div>
  );
}
