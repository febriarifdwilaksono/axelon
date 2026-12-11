import type { MetadataRoute } from "next";
import { TOOLS } from "@/lib/tools";

const B = "https://axelon.online";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/shopee", "/tim", "/harga", "/alat", ...TOOLS.map((t) => `/alat/${t.slug}`), "/syarat", "/faq", "/refund", "/kontak"].map((p) => ({ url: B + p }));
}
