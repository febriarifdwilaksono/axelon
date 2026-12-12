import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";
import { paketUser } from "./langganan";
import { sesiMasihBoleh } from "./perangkat";

export type AppUser = {
  id: string;
  sessionId?: string;
  name: string;
  email: string;
  plan: string;
  planUntil: Date | null;
  role: string;
};

export async function getUser(): Promise<AppUser | null> {
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) return null;
  // Batas perangkat: login lama yang sudah tergeser login baru dianggap keluar.
  if (!(await sesiMasihBoleh(s.user.id, s.session.id))) return null;
  const u = s.user as unknown as AppUser;
  const admins = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return {
    id: u.id,
    sessionId: s.session.id,
    name: u.name,
    email: u.email,
    plan: u.plan ?? "gratis",
    planUntil: u.planUntil ? new Date(u.planUntil) : null,
    role: admins.includes(u.email.toLowerCase()) ? "admin" : (u.role ?? "user"),
  };
}

export async function requireUser(): Promise<AppUser> {
  const u = await getUser();
  if (!u) redirect("/masuk");
  return u;
}

export async function userPlan(u: AppUser) {
  return paketUser(u.id, u.plan, u.planUntil);
}
