import { NextResponse } from "next/server";
import { getUser } from "@/lib/session";
import { deleteProject } from "@/lib/projects";
import { BASE_URL } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(`${BASE_URL}/masuk`, 303);
  const id = Number((await req.formData()).get("id"));
  if (id) await deleteProject(user.id, id);
  return NextResponse.redirect(`${BASE_URL}/app/proyek`, 303);
}
