import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getUser } from "@/lib/session";

export const metadata = { title: "Masuk" };

export default async function Masuk({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getUser().catch(() => null)) redirect("/app");
  const { next } = await searchParams;
  return <AuthForm mode="masuk" next={next} />;
}
