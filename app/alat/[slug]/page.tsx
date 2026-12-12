import Link from "next/link";
import { notFound } from "next/navigation";
import { TOOLS } from "@/lib/tools";
import { ToolRunner } from "@/components/tools/runner";

export function generateStaticParams() {
  return TOOLS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = TOOLS.find((x) => x.slug === slug);
  return t ? { title: `${t.name} Gratis`, description: t.desc } : {};
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = TOOLS.find((x) => x.slug === slug);
  if (!t) notFound();
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link href="/alat" className="text-sm text-mute hover:text-white">← Semua alat</Link>
      <h1 className="mt-4 text-3xl font-extrabold">{t.icon} {t.name}</h1>
      <p className="mt-2 text-mute">{t.desc} Diproses di browser, gratis tanpa batas.</p>
      <div className="mt-8"><ToolRunner slug={t.slug} /></div>
      <div className="card mt-10 flex flex-col items-start gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="font-semibold">Butuh caption atau deskripsi untuk foto ini?</div>
          <div className="text-sm text-mute">Karyawan AI Axelon bisa bantu langsung di Claude atau ChatGPT kamu, gratis.</div>
        </div>
        <Link href="/daftar" className="btn-primary">Coba Karyawan AI</Link>
      </div>
    </div>
  );
}
