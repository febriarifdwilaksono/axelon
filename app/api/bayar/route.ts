import { NextResponse } from "next/server";
import { getUser } from "@/lib/session";
import { createPayment, payReady, type Item } from "@/lib/pay";
import { BASE_URL } from "@/lib/auth";
import type { PlanId } from "@/lib/plans";

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(`${BASE_URL}/masuk?next=/app/koin`, 303);
  if (!payReady()) return NextResponse.redirect(`${BASE_URL}/app/koin?err=bayar`, 303);
  const f = await req.formData();
  const it: Item = f.get("kind") === "plan" ? { kind: "plan", plan: String(f.get("plan")) as PlanId, months: f.get("months") ? Number(f.get("months")) : undefined } : { kind: "koin", amount: Number(f.get("amount")) };
  try {
    return NextResponse.redirect(await createPayment(user, it), 303);
  } catch (e) {
    console.error("bayar", e);
    return NextResponse.redirect(`${BASE_URL}/app/koin?err=bayar`, 303);
  }
}
