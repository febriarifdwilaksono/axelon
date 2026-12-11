import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getUser } from "@/lib/session";

export const metadata = { title: "Masuk" };

export default async function Masuk({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const sp = await searchParams;
  const { next, client_id } = sp;
  const qs = new URLSearchParams(sp).toString();
  if (!client_id && (await getUser().catch(() => null))) redirect(next && /^\/[^/\\]/.test(next) ? next : "/app");
  return <AuthForm mode="masuk" next={next} query={qs ? `?${qs}` : ""} />;
}
