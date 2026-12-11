export const metadata = { title: "Kontak", alternates: { canonical: "https://axelon.online/kontak" } };
export const dynamic = "force-dynamic";

export default function Kontak() {
  const wa = process.env.NEXT_PUBLIC_WA_ADMIN || process.env.WA_ADMIN || "6285555555387";
  const tel = "+" + wa;
  const alamat = process.env.ALAMAT_USAHA || "Indonesia";
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-mute">
      <h1 className="text-3xl font-extrabold text-white">Hubungi Kami</h1>
      <dl className="mt-8 space-y-5">
        <div><dt className="font-bold text-white">Email</dt><dd><a className="hover:text-white" href="mailto:cs@axelon.online">cs@axelon.online</a> (layanan pelanggan), <a className="hover:text-white" href="mailto:billing@axelon.online">billing@axelon.online</a> (pembayaran)</dd></div>
        <div><dt className="font-bold text-white">Telepon / WhatsApp</dt><dd><a className="hover:text-white" href={`https://wa.me/${wa}`}>{tel}</a></dd></div>
        <div><dt className="font-bold text-white">Alamat usaha</dt><dd className="whitespace-pre-line">{alamat}</dd></div>
        <div><dt className="font-bold text-white">Jam layanan</dt><dd>Senin sampai Sabtu, 09.00 sampai 17.00 WIB</dd></div>
      </dl>
    </div>
  );
}
