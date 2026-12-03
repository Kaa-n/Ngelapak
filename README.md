# Ngelapak

Ngelapak adalah aplikasi web untuk melihat dan menyewa lapak usaha di lingkungan Universitas Udayana. Aplikasi menyediakan katalog lapak dan jadwal operasional, pengajuan serta pengelolaan pesanan, pembayaran, pembatalan, ulasan, dan dokumen transaksi.

Aplikasi utama berada di `ngelapak-app/`. README ini adalah panduan utama untuk menyiapkan, menjalankan, dan menguji proyek.

## Daftar isi

- [Fitur dan peran](#fitur-dan-peran)
- [Teknologi](#teknologi)
- [Menjalankan secara lokal](#menjalankan-secara-lokal)
- [Konfigurasi Supabase](#konfigurasi-supabase)
- [Konfigurasi pembayaran Midtrans](#konfigurasi-pembayaran-midtrans)
- [Mode demo](#mode-demo)
- [Perintah pengembangan dan pengujian](#perintah-pengembangan-dan-pengujian)
- [Struktur proyek](#struktur-proyek)
- [Deploy dan keamanan](#deploy-dan-keamanan)
- [Pemecahan masalah](#pemecahan-masalah)

## Fitur dan peran

- **Pengunjung:** melihat katalog, detail lapak, dan jadwal operasional.
- **Penyewa:** membuat akun, mengajukan sewa, melihat pesanan sendiri, mengelola pembatalan yang memenuhi syarat, dan memberi ulasan pada pesanan yang telah selesai.
- **Admin:** mengelola lapak dan ketentuan, memverifikasi pesanan, melihat pembayaran, serta meninjau pembatalan dan bukti refund.
- **Dokumen:** menghasilkan dokumen PDF terkait transaksi, termasuk MOU, kuitansi, dan SPPLA.
- **Mode demo:** mencoba alur penyewa dan admin menggunakan data lokal pada browser tanpa memproses pembayaran sungguhan.

Beberapa aturan bisnis yang diterapkan aplikasi:

- Checkout Midtrans menahan slot selama satu jam jika pembayaran belum selesai.
- Jam mulai sewa menggunakan pukul 08.00 WITA; waktu dan ketersediaan tetap perlu diperiksa terhadap konfigurasi database yang digunakan.
- Pembatalan pembayaran yang telah lunas mengikuti batas waktu pada aplikasi dan perlu ditinjau admin.
- Pesanan yang dibatalkan tidak dapat diberi ulasan.

## Teknologi

- Next.js 16 dengan App Router, React 19, dan TypeScript.
- Tailwind CSS 4 untuk styling.
- Supabase Auth, Postgres, Row Level Security (RLS), dan Storage untuk layanan backend.
- Midtrans Snap untuk checkout pembayaran daring.
- `pdf-lib` dan `qrcode` untuk dokumen dan kode QR; Leaflet untuk peta.
- Node.js Test Runner untuk tes otomatis.

## Menjalankan secara lokal

### Prasyarat

- Node.js 20 atau lebih baru dan npm.
- Proyek Supabase yang sudah dikonfigurasi untuk menjalankan fitur autentikasi dan data aplikasi.
- Kredensial Midtrans Sandbox hanya jika ingin menguji pembayaran sungguhan di lingkungan sandbox.

### Instalasi

Jalankan perintah dari root repositori:

```bash
cd ngelapak-app
npm ci
```

Buat berkas `ngelapak-app/.env.local` secara lokal. Tidak ada berkas `.env.example` yang disediakan saat ini. Isi konfigurasi Supabase:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<supabase-publishable-key>
```

Jalankan server pengembangan dari direktori `ngelapak-app/`:

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000). Hentikan server dengan `Ctrl+C`.

> Perintah `make init` pada `ngelapak-app/Makefile` mengandalkan `.env.example`, yang belum tersedia. Docker Compose di direktori tersebut juga menyertakan PostgreSQL generik, bukan pengganti konfigurasi Supabase aplikasi; karena itu, gunakan langkah npm di atas kecuali konfigurasi Docker sudah disesuaikan untuk lingkungan Anda.

## Konfigurasi Supabase

1. Buat proyek Supabase dan salin URL proyek serta publishable key ke `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` di `.env.local`.
2. Pada Supabase Auth, atur URL aplikasi dan URL redirect konfirmasi email. Untuk pengembangan lokal, tambahkan `http://localhost:3000` dan `http://localhost:3000/auth/callback`; tambahkan URL produksi saat deploy.
3. Terapkan skema dan fungsi SQL dari `ngelapak-app/supabase/migrations/` pada proyek yang sesuai. Terapkan hanya migrasi yang belum dijalankan, sesuai urutan dependensinya; jangan menjalankan ulang migrasi secara membabi buta pada database yang sudah berisi data. Nama awalan `003` digunakan oleh dua file migrasi, jadi periksa nama lengkap file dan kondisi database.
4. Pastikan kebijakan RLS, fungsi database, serta bucket Storage tersedia dan sesuai dengan operasi aplikasi. Bucket yang dirujuk kode mencakup `payment-proofs`, `spot-images`, dan `refund-proofs`.
5. Pendaftaran melalui aplikasi membuat akun penyewa. Akses admin harus diberikan oleh pengelola database melalui mekanisme tepercaya; jangan memberikan hak admin dari form publik.

Sebelum menghubungkan database tim atau produksi, baca `ngelapak-app/AUDIT-TAHAP-1.md` dan verifikasi ulang temuan terhadap keadaan Supabase saat ini. Catatan audit itu menandai sejumlah bagian skema, fungsi, kebijakan, dan Storage yang perlu dikonfirmasi; dokumen tersebut bukan bukti bahwa konfigurasi proyek cloud saat ini sudah lengkap.

## Konfigurasi pembayaran Midtrans

Tambahkan variabel berikut ke `ngelapak-app/.env.local` hanya untuk lingkungan server pengembangan atau produksi:

```dotenv
NGELAPAK_APP_URL=http://localhost:3000
MIDTRANS_SERVER_KEY=<midtrans-sandbox-server-key>
SUPABASE_SERVICE_ROLE_KEY=<supabase-service-role-key>
MIDTRANS_IS_PRODUCTION=false
```

- Gunakan Server Key Sandbox selama pengembangan dan pastikan `MIDTRANS_IS_PRODUCTION=false`.
- `SUPABASE_SERVICE_ROLE_KEY` adalah rahasia server: jangan beri awalan `NEXT_PUBLIC_`, jangan masukkan ke kode browser, dan jangan commit `.env.local`.
- Untuk menerima notifikasi pembayaran, atur Payment Notification URL pada dashboard Midtrans ke `https://<domain-aplikasi>/api/midtrans/notification`. Endpoint ini harus dapat diakses Midtrans melalui HTTPS. Untuk pengembangan lokal, gunakan tunnel HTTPS yang tepercaya bila perlu menguji notifikasi.
- Setelah konfigurasi diubah, mulai ulang server Next.js. Checkout mengarahkan pengguna ke Midtrans; gunakan kredensial uji Sandbox dan pastikan status pembayaran tersinkron di Detail Pesanan.
- Sebelum produksi, ganti semua kunci dengan kredensial produksi, ubah `MIDTRANS_IS_PRODUCTION=true`, atur URL aplikasi publik, dan uji callback serta pencatatan status pembayaran.

## Mode demo

Pada halaman masuk, pilih **Masuk dengan Akun Demo** untuk mencoba alur penyewa. Untuk alur admin demo, gunakan pilihan **Masuk sebagai Admin** atau halaman demo admin. Transaksi demo disimpan di penyimpanan browser (`localStorage`) dan bukan data Supabase; simulasi pembayaran tidak menarik dana dan tidak mengirim transaksi ke Midtrans.

Data demo hanya tersedia pada browser yang sama. Jangan gunakan data demo sebagai bukti transaksi atau untuk menguji konfigurasi keamanan produksi.

## Perintah pengembangan dan pengujian

Jalankan perintah berikut dari `ngelapak-app/`:

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan Next.js. |
| `npm run build` | Membuat build produksi. |
| `npm run start` | Menjalankan build produksi yang sudah dibuat. |
| `npm run lint` | Menjalankan ESLint. |
| `npm test` | Menjalankan tes Node.js di `tests/`. |
| `npx tsc --noEmit` | Memeriksa tipe TypeScript tanpa menghasilkan file build. |

Validasi lengkap:

```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```

## Struktur proyek

```text
.
├── README.md
└── ngelapak-app/
    ├── src/
    │   ├── app/            # Halaman, route API, autentikasi, dan panel admin
    │   ├── components/     # Komponen dan tampilan aplikasi
    │   ├── lib/            # Aturan bisnis, akses Supabase, demo, PDF, dan utilitas
    │   └── types/          # Tipe TypeScript
    ├── public/             # Aset statis, termasuk logo
    ├── supabase/migrations/ # Migrasi skema dan kebijakan database
    ├── tests/              # Tes otomatis Node.js
    ├── package.json
    └── next.config.ts
```

Beberapa route utama:

- `/` — beranda dan katalog lapak.
- `/katalog/[spotId]` — detail lapak.
- `/masuk` dan `/daftar` — autentikasi.
- `/admin` — panel admin terautentikasi.
- `/demo/admin` — panel admin untuk alur demo.
- `/api/pembayaran/checkout` dan `/api/pembayaran/status` — checkout serta pemeriksaan status Midtrans.
- `/api/midtrans/notification` — notifikasi pembayaran dari Midtrans.
- `/api/pesanan/[id]/mou` — unduhan dokumen MOU.

## Deploy dan keamanan

Aplikasi dapat dijalankan pada platform yang mendukung Next.js, route server, dan variabel lingkungan server. Sebelum deploy:

- Jalankan tes, pemeriksaan tipe, lint, dan build.
- Konfigurasikan URL dan redirect Supabase Auth untuk domain produksi.
- Periksa migrasi, fungsi database, RLS, dan bucket Storage pada proyek yang benar.
- Tambahkan `NEXT_PUBLIC_SUPABASE_URL` serta `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` sebagai environment variables aplikasi.
- Simpan `MIDTRANS_SERVER_KEY` dan `SUPABASE_SERVICE_ROLE_KEY` sebagai rahasia server; jangan pernah memublikasikannya.
- Atur `NGELAPAK_APP_URL`, endpoint notifikasi HTTPS Midtrans, dan mode lingkungan pembayaran yang sesuai.
- Uji alur daftar/masuk, booking, pembayaran, callback, pembatalan, refund, dan pembuatan dokumen di lingkungan staging sebelum produksi.

## Pemecahan masalah

- **Konfigurasi Supabase tidak ditemukan:** pastikan `.env.local` berada di `ngelapak-app/`, nama variabel tepat, lalu mulai ulang server.
- **Redirect konfirmasi email gagal:** periksa URL situs dan daftar redirect di Supabase Auth, termasuk path `/auth/callback`.
- **Checkout Midtrans tidak tersedia:** periksa `NGELAPAK_APP_URL`, `MIDTRANS_SERVER_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, dan `MIDTRANS_IS_PRODUCTION`.
- **Status pembayaran tidak berubah:** pastikan Payment Notification URL dapat dijangkau melalui HTTPS dan konfigurasi fungsi/database yang digunakan aplikasi sudah diterapkan.
- **Unggah gambar atau bukti gagal:** pastikan bucket Storage terkait tersedia dan kebijakan aksesnya sesuai.

Untuk perubahan aplikasi, jalankan perintah dari folder `ngelapak-app/`; dokumentasi ini menjadi sumber panduan proyek yang utama.