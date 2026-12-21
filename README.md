# tv-afc — Digital Signage Masjid

Tampilan jadwal sholat dan informasi untuk TV masjid, dengan admin jarak jauh. Dibuat untuk Masjid Al Fattah, Rembang.

## Fitur
- Jadwal sholat dihitung di perangkat (parameter Kemenag RI), tetap berjalan tanpa internet
- Layar adzan, hitung mundur iqamah, dan layar tenang saat sholat
- Slide teks, gambar, video; teks berjalan; petugas Jumat; kajian; laporan kas
- Mode Ramadhan dan Mode Acara
- Halaman admin dengan pendaftaran yang harus disetujui admin

## Teknologi
HTML, CSS, dan JavaScript tanpa proses build · Supabase (database, login, file) · GitHub Pages · dijalankan di Android TV box dengan aplikasi kiosk browser.

## Memakai untuk masjid lain
1. Fork repository ini.
2. Buat project Supabase sendiri, lalu jalankan `supabase/schema.sql` dan `supabase/approval.sql`.
3. **Ganti isi `config.js`** dengan Project URL dan publishable key milik Anda. Jangan memakai nilai bawaan.
4. Ganti identitas di `shared/defaults.js` dan logo di `assets/`.
5. Aktifkan GitHub Pages. Di tab **Actions**, aktifkan workflow *Keep Supabase alive*.

Langkah lengkap ada di [PANDUAN.md](PANDUAN.md).

## Keamanan
- Publishable key memang boleh publik; data dilindungi Row Level Security.
- `approval.sql` **wajib** dijalankan. Tanpa itu, siapa pun yang mendaftar bisa mengubah tampilan TV.
- Jangan pernah commit *secret key*, *service_role key*, atau kata sandi.

## Lisensi
Kode berlisensi [MIT](LICENSE). Logo dan nama Al Fattah Center (`assets/logo.jpg` dan identitas di konfigurasi) **tidak** termasuk dalam lisensi ini.
