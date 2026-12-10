import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getAgent } from "@/lib/agents";
import { requireUser, userPlan } from "@/lib/session";
import { Chat } from "@/components/chat";

export const dynamic = "force-dynamic";

export default async function AgentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const agent = getAgent(slug);
  if (!agent) notFound();
  const user = await requireUser();
  if (!agent.free && !userPlan(user).allAgents) redirect("/harga");
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/app" className="text-sm text-mute hover:text-white">← Dashboard</Link>
      <div className="mt-4 flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-xl bg-white/5 text-2xl">{agent.emoji}</span>
        <div>
          <h1 className="text-xl font-bold">{agent.name}</h1>
          <p className="text-sm text-mute">{agent.role}</p>
        </div>
      </div>
      <Chat agent={{ slug: agent.slug, name: agent.name, intro: agent.intro, starters: agent.starters }} enabled={!!process.env.ANTHROPIC_API_KEY} />
    </div>
  );
}
