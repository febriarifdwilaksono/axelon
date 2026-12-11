import { NextResponse } from "next/server";
import { getUser } from "@/lib/session";
import { removeShop } from "@/lib/shopee";
import { BASE_URL } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(`${BASE_URL}/masuk`, 303);
  const f = await req.formData();
  const shopId = String(f.get("shop_id") ?? "");
  if (shopId) await removeShop(user.id, shopId);
  return NextResponse.redirect(`${BASE_URL}/app/shopee`, 303);
}
