# RentMate Malang

Marketplace sewa motor untuk wilayah Malang Raya (Kota Malang & Batu), menghubungkan penyewa (Customer), pemilik motor (Owner), dan pengelola platform (Admin).

## Tech Stack
- **Frontend & Server Actions**: Next.js 16 (App Router, TypeScript), Tailwind CSS v4, Lucide Icons, React Hook Form + Zod, Sonner
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Realtime, RLS, RPC)
- **Distance Routing**: Google Directions API (jika `GOOGLE_MAPS_API_KEY` diisi) atau OSRM Public API (`https://router.project-osrm.org`)

## Ringkasan Skema Database (ER)
- **Pengguna & Peran**: `users`, `roles` (`Admin`, `Owner`, `Customer`), `user_roles`, `user_addresses`
- **Armada**: `motorcycles`, `motorcycle_photos`, `motorcycle_availability`
- **Transaksi Sewa**: `bookings`, `booking_status_history`, `payments`, `office_locations`, `delivery_details`
- **Keuangan Mitra & Ulasan**: `owner_earnings`, `owner_payouts`, `reviews`
- **Views**: `v_motorcycle_catalog`, `v_motorcycle_reviews`, `v_owner_motorcycle_status`
- **RPC**: `create_booking`, `update_booking_status`, `get_unavailable_ranges`, `become_owner`, `admin_dashboard_stats`

## Langkah Setup
1. Jalankan skrip SQL schema Supabase (`01_schema_supabase.sql`) pada proyek Supabase Anda dan pastikan bucket Storage `motorcycle-photos` (public) sudah dibuat.
2. Salin `.env.example` menjadi `.env` dan isi variabel berikut:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...
   GOOGLE_MAPS_API_KEY= # Opsional, fallback otomatis ke OSRM
   ```
3. Install dependensi dan jalankan server pengembangan:
   ```bash
   npm install
   npm run dev
   ```
4. Untuk memperbarui tipe database langsung dari Supabase CLI:
   ```bash
   npx supabase gen types typescript --project-id <project-id> > src/types/database.ts
   ```

## Scripts
- `npm run dev` — Menjalankan server development
- `npm run build` — Build produksi Next.js
- `npm run start` — Menjalankan hasil build produksi
- `npm run lint` — Menjalankan ESLint

## Checklist Pengujian Manual End-to-End
1. **Registrasi & Jadi Pemilik**: Daftar akun baru di `/register` -> buka `/dashboard` -> klik **Jadi Pemilik Motor** (atau daftar via `/register?role=owner`) -> pastikan diarahkan ke `/owner`.
2. **Tambah Motor**: Di `/owner/motors/new`, daftarkan motor baru, unggah foto ke bucket `motorcycle-photos`, pilih foto utama -> status `Pending` ("Menunggu verifikasi admin").
3. **Verifikasi Admin**: Masuk sebagai Admin -> buka `/admin/motors` -> klik **Setujui** pada motor baru -> pastikan motor tampil di `/` dan `/motor`.
4. **Pemesanan Customer**: Masuk dengan akun kedua -> buka `/motor/[id]` -> pilih rentang tanggal (cek penolakan tanggal bentrok), pilih `Ambil sendiri` atau `Antar ke lokasi` (hitung jarak OSRM/Google + Rp3.000/km) -> klik **Pesan Sekarang**.
5. **Pembayaran**: Di `/checkout/[bookingId]`, pilih metode (`Transfer` / `QRIS` / `Cash`) dan kirim konfirmasi -> status `Pending`.
6. **Verifikasi Pembayaran**: Di `/admin/payments`, Admin menandai pembayaran `Paid` -> status booking otomatis `Confirmed`.
7. **Serah Terima & Pengembalian**: Di `/owner/bookings`, Owner klik **Serahkan Motor** (`Confirmed` -> `Active`), lalu saat selesai klik **Motor Dikembalikan** (`Active` -> `Completed`). Pastikan baris `owner_earnings` terbuat (komisi 10%).
8. **Pencairan Dana**: Di `/admin/payouts`, Admin mengubah earning `Pending` -> `Available`. Di `/owner/earnings`, Owner klik **Cairkan Dana** dan isi rekening -> Admin memproses payout (`Processed`).
9. **Ulasan**: Di `/dashboard` tab **Riwayat Sewa**, Customer memberi ulasan bintang 1–5 dan komentar -> ulasan muncul di halaman `/motor/[id]` dan landing page. 

tes push