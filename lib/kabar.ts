// Kabar terbaru Axelon (tampil di lonceng dashboard). Tambah di paling atas tiap ada rilis.
export const KABAR: { tgl: string; judul: string; isi: string; href?: string }[] = [
  { tgl: "2026-12-13", judul: "Chat Agen & Transkrip Video", isi: "Ngobrol dengan agen langsung di web tanpa Claude atau ChatGPT, dan ubah video atau audio jadi teks. Bayar pakai koin sesuai pemakaian.", href: "/app/chat" },
  { tgl: "2026-12-13", judul: "Studio AI", isi: "Pilih sendiri model AI-nya: Seedance, Kling, ElevenLabs, Nano Banana, FLUX, Seedream. Bayar pakai koin, koin kembali kalau gagal.", href: "/app/studio" },
  { tgl: "2026-12-13", judul: "Papan tugas & profil agen", isi: "Tugas proyek sekarang berbentuk papan 5 kolom yang bisa diseret, hasil AI otomatis jadi kartu, dan tiap agen punya halaman profil.", href: "/app/karyawan" },
  { tgl: "2026-12-13", judul: "Ruang kerja proyek baru", isi: "Satu proyek, semua di satu tempat: tugas, agen, hasil AI, Drive, landing page, dan pengaturan brand.", href: "/app/proyek" },
  { tgl: "2026-12-13", judul: "Klip video Wan 2.2", isi: "Pilihan klip video AI paling hemat di platform Konten TikTok.", href: "/app/proyek/baru?tim=tiktok" },
  { tgl: "2026-12-12", judul: "Platform Konten TikTok", isi: "Satya dan 7 agen: dari riset tren sampai video 9:16 bersuara siap upload.", href: "/app/proyek/baru?tim=tiktok" },
];
