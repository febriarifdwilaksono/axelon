import { redirect } from "next/navigation";
import { getUser } from "@/lib/session";
import { Consent } from "@/components/consent";

export const metadata = { title: "Izinkan akses" };
export const dynamic = "force-dynamic";

export default async function Izin({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const sp = await searchParams;
  const user = await getUser().catch(() => null);
  if (!user) redirect(`/masuk?${new URLSearchParams(sp).toString()}`);
  return <Consent email={user.email} clientId={sp.client_id ?? ""} scope={sp.scope ?? ""} />;
}
