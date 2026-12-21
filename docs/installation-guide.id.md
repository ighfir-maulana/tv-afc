# Signage Masjid — Panduan Pemasangan

Arsitektur (semua gratis):

```
Admin (HP/laptop) ──► Supabase (database + file, gratis)
                            │  sinkron tiap 5 menit saat ada WiFi
                            ▼
STB MXQ Pro ──► Fully Kiosk Browser ──► https://<user>.github.io/<repo>/  (GitHub Pages, gratis)
   • jadwal sholat dihitung DI STB (tidak butuh internet)
   • konten & media terakhir disimpan di STB (tetap tampil saat WiFi putus)
```

## 1. Supabase (database & login admin)
1. Daftar di https://supabase.com → **New project** (region: Singapore).
2. Buka **SQL Editor** → tempel isi `supabase/schema.sql` → **Run**.
3. **Authentication → Sign In / Providers**: biarkan *Allow new users to sign up* **aktif**, dan **matikan** *Confirm email* (provider Email). Keamanan dijaga oleh persetujuan admin.
   - Buat akun admin pertama lewat tombol **Daftar akun baru** di halaman admin.
   - Jalankan `supabase/approval.sql` di SQL Editor, setelah mengganti email contoh di bagian bawah dengan email admin pertama.
   - Pendaftar berikutnya cukup **Daftar**, lalu admin menekan **Setujui** di bagian *Akun admin*. Setujui hanya orang yang Anda kenal dan yang memberi tahu bahwa ia baru mendaftar.
4. **Project Settings → API**: salin *Project URL* dan *anon public key* ke `config.js`.

> Catatan: project Supabase gratis akan di-*pause* jika 7 hari tidak ada aktivitas. Karena TV sinkron tiap 5 menit, ini tidak akan terjadi selama TV sering menyala. Jika ter-pause, TV tetap jalan memakai data terakhir; cukup klik *Restore* di dashboard Supabase.

## 2. GitHub Pages (hosting tampilan & admin)
1. Buat akun GitHub → repository baru, misal `signage-masjid` (Public).
2. Unggah semua file proyek ini (atau fork repository).
3. **Settings → Pages → Branch: main / root → Save**.
4. Alamat:
   - TV: `https://<user>.github.io/signage-masjid/`
   - Admin: `https://<user>.github.io/signage-masjid/admin/` (simpan sebagai bookmark di HP admin)

## 3. Menyiapkan STB MXQ Pro
1. Sambungkan STB ke **HDMI 1** TV, sambungkan WiFi, cek **Settings → About** (catat versi Android & RAM).
2. **Settings → Date & time**: *Automatic* ON, zona waktu **Jakarta (GMT+7)**.
3. Pasang **Fully Kiosk Browser** dari Play Store (atau APK resmi dari fully-kiosk.com jika Play Store tidak ada). Jika WebView usang, perbarui **Android System WebView** / Chrome di Play Store.
4. Di Fully Kiosk → Settings:
   - *Start URL* = alamat TV di atas
   - *Web Content → Autoplay Videos* ON; *Web Auto Reload → Reload on Internet Reconnect* ON
   - *Device Management → Keep Screen On* ON; *Launch on Boot* ON
   - *Kiosk Mode* (versi PLUS, opsional) untuk mengunci agar jamaah tidak bisa keluar
5. Atur resolusi STB ke **1080p 60Hz** (Settings → Display).
6. Saat TV dinyalakan → STB menyala → langsung tampil signage. Tidak perlu menyentuh apa-apa.

**Saran:** colokkan STB (pakai adaptornya sendiri, bukan USB TV) ke stopkontak yang **selalu menyala**, lalu matikan TV saja dengan remote. Jam STB tetap berjalan. Tambahkan mini UPS 5V bila stopkontak itu bisa ikut dimatikan.

## 4. Pindah mode (untuk pengurus) — tempel di dekat TV
```
┌───────────────────────────────────────────┐
│  PRESENTASI:  colok HDMI laptop          │
│               → remote TV: tekan INPUT   │
│               → pilih HDMI 2             │
│  KEMBALI KE JADWAL SHOLAT:               │
│               → tekan INPUT → HDMI 1     │
└───────────────────────────────────────────┘
```
- Siapkan kabel HDMI panjang (5–10 m) dari HDMI 2 TV ke meja presenter, rapikan di dinding. Ini kabel tetap; pengurus hanya mencolok ujungnya ke laptop.
- Di laptop Windows tekan **Win + P → Duplicate** bila layar tidak muncul.
- Jika ingin lebih mudah: Sharp AQUOS umumnya otomatis pindah ke HDMI yang baru dicolok (fitur *Auto Input/CEC*), cek di menu TV.
- **Mode Acara** (dari admin): layar penuh ucapan selamat datang untuk event.

## 5. Konten
- Gambar: area slide berasio **2:1** — rancang di Canva ukuran **1300×650** agar penuh (gambar 16:9 tetap tampil, dengan sedikit bingkai gelap).
- Video: MP4 H.264 **720p**, tanpa suara, maks ±20 MB (STB RAM kecil).
- Teks besar: dari jarak & tinggi pemasangan TV, hindari teks < 40px pada desain gambar.

## 6. Kendala umum
| Gejala | Solusi |
|---|---|
| Jam/jadwal salah setelah listrik padam | STB tidak punya baterai jam. Tunggu WiFi tersambung (otomatis benar), atau atur manual di Settings → Date & time. Layar menampilkan peringatan merah jika tahun salah. |
| Perubahan admin tidak muncul | Tunggu ≤5 menit, atau tekan **R** di mini keyboard. |
| Jadwal beda 1–2 menit dengan Kemenag | Admin → *Koreksi jadwal*. |
| Tanggal Hijriah beda 1 hari | Admin → *Koreksi tanggal Hijriah*. |
