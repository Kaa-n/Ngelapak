Ngelapak adalah aplikasi Next.js untuk melihat dan menyewa lapak usaha di Universitas Udayana. Panduan instalasi, konfigurasi, pengujian, dan deployment utama tersedia di [README root](../README.md).

## Panel admin dan Supabase

Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` di `.env.local`. Terapkan hanya migrasi yang belum dijalankan dari `supabase/migrations/`, sesuai dependensi dan setelah diuji pada proyek pengembangan. Ada dua file yang memakai awalan `003`; gunakan nama lengkap file. Untuk proyek tim, tinjau [audit Supabase](AUDIT-TAHAP-1.md) dan cocokkan kondisi database terlebih dahulu. Lihat [README root](../README.md) untuk langkah konfigurasi lengkap.

| Akses | Tamu | Penyewa | Admin |
| --- | --- | --- | --- |
| Katalog dan detail lapak | Ya | Ya | Ya |
| Mengajukan sewa | Masuk dahulu | Ya | Tidak |
| Pesanan Saya | Tidak | Milik sendiri | Tidak |
| Kelola Lapak, Riwayat Pembayaran, dan Refund | Tidak | Tidak | Ya |

Tambahkan URL aplikasi dan `/auth/callback` ke konfigurasi redirect Supabase Auth untuk konfirmasi email. Gunakan akun yang sudah diberikan role `admin` oleh pengelola database untuk mengakses `/admin`. Pendaftaran umum membuat akun penyewa.

Untuk menguji Midtrans, gunakan Server Key dari Sandbox sebagai `MIDTRANS_SERVER_KEY`. Isi `SUPABASE_SERVICE_ROLE_KEY` dengan kredensial proyek pengembangan, `NGELAPAK_APP_URL` dengan URL aplikasi, dan `MIDTRANS_IS_PRODUCTION=false`. Simpan kedua kunci hanya di server. Pasang URL publik HTTPS `/api/midtrans/notification` sebagai Payment Notification URL di dashboard Midtrans Sandbox. Uji pembayaran lalu periksa status **Lunas** dan unduh PDF MOU di Detail Pesanan. Dokumen yang dihasilkan adalah draf berbasis data pesanan.

Pesanan Midtrans menahan slot selama batas bayar satu jam. Jika notifikasi kedaluwarsa tidak diterima, pemeriksaan ulang dilakukan dari Detail Pesanan atau ketika ada percobaan pemesanan pada tanggal yang bertabrakan. Mulai sewa pukul 08.00 WITA dan checkout ditutup satu jam sebelumnya. Pengajuan batal dibuka setelah lunas dan ditutup pada waktu yang lebih awal antara 24 jam setelah lunas atau 24 jam sebelum sewa mulai. Admin menyetujui atau menolak pembatalan. Persetujuan membuka slot dan admin mencatat bukti refund setelah transfer dilakukan.

Riwayat Pembayaran menampilkan status Midtrans serta tautan ke bukti pesanan transfer lama yang masih menunggu. Pendapatan dasbor adalah pembayaran bruto, dengan tren berdasarkan waktu konfirmasi dan okupansi berdasarkan tanggal WITA.

**Masuk dengan Akun Demo** menyediakan Ayu dan Bayu untuk mencoba alur penyewa. Buat pesanan, buka Detail Pesanan, lalu pilih **Simulasikan pembayaran berhasil**. Pilih **Masuk sebagai Admin** untuk melihat transaksi browser yang sama di `/demo/admin/pembayaran` dan memproses pengajuan pembatalan demo. Data demo disimpan di browser.

Pemeriksaan: `npm test`, `npx tsc --noEmit`, `npm run lint`, dan `npm run build`.

## Menjalankan aplikasi

Dari direktori ini, instal dependensi dengan `npm ci`, siapkan `.env.local` sesuai [panduan konfigurasi](../README.md#menjalankan-secara-lokal), lalu jalankan `npm run dev`. Buka [http://localhost:3000](http://localhost:3000).

Daftar perintah, struktur proyek, catatan migrasi, konfigurasi Supabase dan Midtrans, serta panduan deployment tersedia di [README root](../README.md).
