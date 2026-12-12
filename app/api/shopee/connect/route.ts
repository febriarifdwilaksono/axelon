import { NextResponse } from "next/server";
import { getUser, userPlan } from "@/lib/session";
import { authLink, listShops, shopeeReady } from "@/lib/shopee";
import { BASE_URL } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.redirect(`${BASE_URL}/masuk?next=/app/shopee`);
  if (!shopeeReady()) return NextResponse.redirect(`${BASE_URL}/app/shopee?err=belum-aktif`);
  const shops = await listShops(user.id);
  if (shops.length >= (await userPlan(user)).shopeeShops) return NextResponse.redirect(`${BASE_URL}/app/shopee?err=batas`);
  return NextResponse.redirect(authLink(user.id));
}
