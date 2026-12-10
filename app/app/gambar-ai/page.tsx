import Link from "next/link";
import { requireUser } from "@/lib/session";
import { ImageGen } from "@/components/image-gen";
import { imageProvider, providerSupportsRatio } from "@/lib/image";

export const metadata = { title: "Gambar AI" };
export const dynamic = "force-dynamic";

export default async function GambarAI() {
  await requireUser();
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/app" className="text-sm text-mute hover:text-white">← Dashboard</Link>
      <h1 className="mt-4 text-2xl font-bold">Gambar AI</h1>
      <p className="text-sm text-mute">Tulis deskripsi sejelas mungkin. Bahasa Inggris biasanya memberi hasil paling bagus.</p>
      <ImageGen enabled={!!imageProvider()} ratios={providerSupportsRatio()} />
    </div>
  );
}
