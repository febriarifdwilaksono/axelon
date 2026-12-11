import { NextResponse } from "next/server";
import { getUser } from "@/lib/session";
import { connectShop, readState } from "@/lib/shopee";
import { BASE_URL } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const code = u.searchParams.get("code");
  const shopId = u.searchParams.get("shop_id");
  const stateUser = readState(u.searchParams.get("state") ?? "");
  const user = await getUser();
  if (!user || !stateUser || stateUser !== user.id || !code || !shopId)
    return NextResponse.redirect(`${BASE_URL}/app/shopee?err=gagal`);
  try {
    await connectShop(user.id, code, shopId);
  } catch (e) {
    console.error("shopee connect", e);
    return NextResponse.redirect(`${BASE_URL}/app/shopee?err=gagal`);
  }
  return NextResponse.redirect(`${BASE_URL}/app/shopee?ok=1`);
}
