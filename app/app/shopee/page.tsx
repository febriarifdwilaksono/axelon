import Link from "next/link";
import { requireUser, userPlan } from "@/lib/session";
import { listItems, listOrders, listShops, rp, shopeeReady, type ShopRow } from "@/lib/shopee";
import { ConnectGuide } from "@/components/connect-guide";
import { MCP_RESOURCE } from "@/lib/auth";

export const metadata = { title: "Shopee" };
export const dynamic = "force-dynamic";

const PESAN: Record<string, string> = {
  "belum-aktif": "Koneksi Shopee belum diaktifkan admin. Coba lagi nanti.",
  batas: "Jumlah toko sudah mencapai batas paket kamu. Upgrade untuk menambah toko.",
  gagal: "Gagal menghubungkan toko. Ulangi dari tombol Hubungkan Toko.",
};

const BELUM_KIRIM = new Set(["UNPAID", "READY_TO_SHIP", "PROCESSED", "RETRY_SHIP"]);

async function Ringkasan({ shop }: { shop: ShopRow }) {
  try {
    const [items, orders] = await Promise.all([listItems(shop, 200), listOrders(shop, 7)]);
    const low = items.filter((i) => i.stock != null && i.stock <= 5).sort((a, b) => (a.stock ?? 0) - (b.stock ?? 0));
    const omzet = orders.filter((o) => o.order_status !== "CANCELLED").reduce((s, o) => s + (o.total_amount ?? 0), 0);
    const pending = orders.filter((o) => BELUM_KIRIM.has(o.order_status)).length;
    return (
      <>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          {[
            ["Produk aktif", items.length.toLocaleString("id-ID")],
            ["Pesanan 7 hari", orders.length.toLocaleString("id-ID")],
            ["Omzet 7 hari", rp(omzet)],
            ["Perlu diproses", pending.toLocaleString("id-ID")],
          ].map(([l, v]) => (
            <div key={l} className="rounded-xl border border-line bg-ink/60 p-4">
              <div className="text-xs text-mute">{l}</div>
              <div className="mt-1 text-xl font-bold">{v}</div>
            </div>
          ))}
        </div>
        <div className="mt-5">
          <div className="text-sm font-semibold">Stok menipis (≤ 5)</div>
          {low.length === 0 ? (
            <p className="mt-1 text-sm text-mute">Aman, belum ada yang menipis.</p>
          ) : (
            <ul className="mt-2 divide-y divide-line/60 text-sm">
              {low.slice(0, 10).map((i) => (
                <li key={i.item_id} className="flex justify-between gap-3 py-2">
                  <span className="truncate">{i.item_name}</span>
                  <span className={i.stock === 0 ? "text-red-400" : "text-orange-300"}>{i.stock} stok</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </>
    );
  } catch (e) {
    return <p className="mt-4 text-sm text-red-300">Data toko belum bisa diambil: {(e as Error).message}. Coba hubungkan ulang.</p>;
  }
}

export default async function ShopeePage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const user = await requireUser();
  const plan = userPlan(user);
  const sp = await searchParams;
  const shops = await listShops(user.id);
  const ready = shopeeReady();
  const canAdd = ready && shops.length < plan.shopeeShops;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/app" className="text-sm text-mute hover:text-white">← Dashboard</Link>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold"><span className="text-[#ff6a3d]">Shopee</span> · toko kamu</h1>
          <p className="text-sm text-mute">{shops.length} dari {plan.shopeeShops} toko terhubung (paket {plan.name})</p>
        </div>
        {canAdd ? (
          <a href="/api/shopee/connect" className="btn bg-[#ee4d2d] text-white hover:bg-[#ee4d2d]/85">+ Hubungkan Toko</a>
        ) : ready ? (
          <Link href="/harga" className="btn-primary">Upgrade untuk tambah toko</Link>
        ) : null}
      </div>

      {sp.ok && <div className="card mt-6 border-lime/40 p-4 text-sm text-lime">Toko berhasil terhubung 🎉</div>}
      {sp.err && <div className="card mt-6 border-red-400/40 p-4 text-sm text-red-300">{PESAN[sp.err] ?? "Terjadi kesalahan."}</div>}
      {!ready && <div className="card mt-6 p-4 text-sm text-mute">Koneksi Shopee sedang disiapkan. Begitu aktif, tombol Hubungkan Toko muncul di sini.</div>}

      {shops.map((s) => (
        <div key={s.shop_id} className="card mt-6 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-lg font-semibold">{s.shop_name || `Toko ${s.shop_id}`}</div>
              <div className="text-xs text-mute">ID {s.shop_id}{s.region ? ` · ${s.region}` : ""}</div>
            </div>
            <form action="/api/shopee/disconnect" method="post">
              <input type="hidden" name="shop_id" value={s.shop_id} />
              <button className="btn-ghost text-xs">Putuskan</button>
            </form>
          </div>
          <Ringkasan shop={s} />
        </div>
      ))}

      {shops.length > 0 && (
        <div className="card mt-6 p-5 text-sm">
          <div className="font-semibold">Coba suruh di Claude</div>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-mute">
            <li>&quot;Rangkum pesanan Shopee 7 hari terakhir dari Axelon&quot;</li>
            <li>&quot;Produk apa yang stoknya mau habis?&quot;</li>
            <li>&quot;Ubah stok gantungan kunci akrilik jadi 50&quot;</li>
            <li>&quot;Tulis ulang deskripsi 3 produk terlarisku biar lebih menjual&quot;</li>
          </ul>
        </div>
      )}

      <div className="mt-8"><ConnectGuide url={MCP_RESOURCE} /></div>
    </div>
  );
}
