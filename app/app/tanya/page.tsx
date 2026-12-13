import { requireUser } from "@/lib/session";
import { TanyaAI } from "@/components/tanya-ai";
import { HARGA_AI, aiBerbayarAktif } from "@/lib/ai-berbayar";

export const metadata = { title: "Asisten AI" };
export const dynamic = "force-dynamic";

export default async function Tanya() {
  await requireUser();
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mt-4 text-2xl font-bold">Asisten AI</h1>
      <p className="text-sm text-mute">Belum punya ChatGPT atau Claude? Tanya dan minta tulisan langsung di sini, bayar pakai koin sesuai pemakaian. Profil bisnis kamu ikut dipakai supaya jawabannya pas.</p>
      <TanyaAI enabled={aiBerbayarAktif()} per1k={HARGA_AI.tanyaPer1k} min={HARGA_AI.tanyaMin} />
    </div>
  );
}
