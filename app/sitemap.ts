import type { MetadataRoute } from "next";
import { TOOLS } from "@/lib/tools";
import { TEAMS_AKTIF } from "@/lib/teams";

const B = "https://axelon.online";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/tim", ...TEAMS_AKTIF.map((t) => `/tim/${t.slug}`), "/harga", "/alat", ...TOOLS.map((t) => `/alat/${t.slug}`), "/syarat", "/faq", "/refund", "/kontak"].map((p) => ({ url: B + p }));
}
