import { requireUser } from "@/lib/session";
import { TranskripVideo } from "@/components/transkrip-video";
import { HARGA_AI, aiBerbayarAktif } from "@/lib/ai-berbayar";

export const metadata = { title: "Transkrip Video" };
export const dynamic = "force-dynamic";

export default async function Transkrip() {
  await requireUser();
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mt-4 text-2xl font-bold">Transkrip Video</h1>
      <p className="text-sm text-mute">Ubah suara di video atau audio jadi teks dan subtitle (.srt). Cocok untuk bedah konten kompetitor, bikin caption, atau subtitle video.</p>
      <TranskripVideo enabled={aiBerbayarAktif()} perMenit={HARGA_AI.transkripPerMenit} maksMenit={HARGA_AI.transkripMaksMenit} maksMb={HARGA_AI.transkripMaksMb} />
    </div>
  );
}
