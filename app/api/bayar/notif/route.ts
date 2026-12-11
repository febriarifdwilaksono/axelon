import { settle } from "@/lib/pay";

// Notifikasi dari iPaymu. Isinya tidak dipercaya: status dicek ulang ke API iPaymu di settle().
export async function POST(req: Request) {
  const ct = req.headers.get("content-type") ?? "";
  const data: Record<string, string> = ct.includes("json")
    ? await req.json().catch(() => ({}))
    : Object.fromEntries([...(await req.formData().catch(() => new FormData())).entries()].map(([k, v]) => [k, String(v)]));
  const orderId = data.reference_id || data.referenceId;
  const trx = data.trx_id || data.trxId || data.transactionId;
  if (orderId && trx) {
    try {
      await settle(orderId, trx);
    } catch (e) {
      console.error("notif ipaymu", e);
      return Response.json({ ok: false }, { status: 500 });
    }
  }
  return Response.json({ ok: true });
}
