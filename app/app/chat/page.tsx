import { requireUser } from "@/lib/session";
import { saldo } from "@/lib/koin";
import { AGENTS } from "@/lib/agents";
import { KOIN_CHAT_MIN, deepinfraAktif } from "@/lib/deepinfra";
import { ChatAgen } from "@/components/chat-agen";

export const metadata = { title: "Chat Agen" };
export const dynamic = "force-dynamic";

export default async function ChatPage() {
  const user = await requireUser();
  const agen = AGENTS.map((a) => ({ slug: a.slug, name: a.name, role: a.role, emoji: a.emoji, intro: a.intro, starters: a.starters }));
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mt-4 text-2xl font-bold">Chat Agen</h1>
      <p className="text-sm text-mute">Ngobrol langsung dengan agen di sini, tanpa perlu Claude atau ChatGPT. Bayar pakai koin sesuai panjang balasan.</p>
      <ChatAgen agen={agen} aktif={deepinfraAktif()} saldoAwal={await saldo(user.id)} min={KOIN_CHAT_MIN()} />
    </div>
  );
}
