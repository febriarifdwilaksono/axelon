import { requireUser } from "@/lib/session";
import { saldo } from "@/lib/koin";
import { TRANSKRIP_MAKS_MB, TRANSKRIP_MAKS_MENIT, deepinfraAktif, koinTranskripMenit } from "@/lib/deepinfra";
import { TranskripForm } from "@/components/transkrip-form";

export const metadata = { title: "Transkrip Video" };
export const dynamic = "force-dynamic";

export default async function TranskripPage() {
  const user = await requireUser();
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mt-4 text-2xl font-bold">Transkrip Video & Audio</h1>
      <p className="text-sm text-mute">Ubah ucapan di video atau rekaman jadi teks. Cocok untuk membedah video referensi, membuat caption, atau mengubah rekaman jadi artikel.</p>
      <TranskripForm aktif={deepinfraAktif()} perMenit={koinTranskripMenit()} maksMb={TRANSKRIP_MAKS_MB} maksMenit={TRANSKRIP_MAKS_MENIT} saldoAwal={await saldo(user.id)} />
    </div>
  );
}
