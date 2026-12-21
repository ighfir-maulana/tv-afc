<div align="center">

<img src="assets/logo.jpg" alt="Logo Al Fattah Center" width="110">

# tv-afc · Digital Signage Masjid

**Jadwal sholat dan pengumuman di TV masjid, tetap jalan tanpa internet, diatur dari HP.**

[![Lisensi: MIT](https://img.shields.io/badge/License-MIT-EE8A1C.svg)](LICENSE)
[![Keep Supabase alive](https://github.com/ighfir-maulana/tv-afc/actions/workflows/keep-alive.yml/badge.svg)](https://github.com/ighfir-maulana/tv-afc/actions/workflows/keep-alive.yml)
![Vanilla JS](https://img.shields.io/badge/JavaScript-no%20build%20step-4A2E1C.svg)
![Offline first](https://img.shields.io/badge/PWA-offline%20first-4A2E1C.svg)

[**Tampilan langsung**](https://ighfir-maulana.github.io/tv-afc/) · [Panduan pemasangan](docs/installation-guide.id.md) · [English](README.md)

<img src="docs/screenshots/tv-main.png" alt="Tampilan utama berisi jam, hitung mundur sholat berikutnya, dan jadwal sholat hari ini">

</div>

## Latar belakang

TV masjid sering dijalankan dengan Android box murah dan WiFi yang tidak stabil. Proyek ini menjaga jadwal tetap benar dan terlihat tanpa koneksi, gratis untuk dihosting, dan bisa diperbarui dari jarak jauh oleh pengurus yang tidak berlatar teknis.

Antarmukanya berbahasa Indonesia.

## Fitur

| Tampilan TV | Administrasi |
|---|---|
| Jadwal sholat dihitung di perangkat (parameter Kemenag RI) | Dashboard yang nyaman di HP |
| Layar adzan, hitung mundur iqamah, layar tenang saat sholat | Pengumuman, gambar, dan video dengan rentang tanggal |
| Tanggal Masehi dan Hijriah | Petugas Jumat, jadwal kajian, laporan kas |
| Teks berjalan, slide bergantian, Mode Ramadhan dan Mode Acara | Pendaftaran akun dengan persetujuan admin |

<table>
<tr>
<td width="65%"><img src="docs/screenshots/tv-iqamah.png" alt="Layar hitung mundur iqamah"><br><p align="center"><sub>Hitung mundur iqamah</sub></p></td>
<td width="35%"><img src="docs/screenshots/admin.png" alt="Dashboard admin, tab tampilan"><br><p align="center"><sub>Dashboard admin</sub></p></td>
</tr>
</table>

## Arsitektur

```mermaid
flowchart LR
    A[HP admin] -->|ubah| S[(Supabase<br>Postgres · Auth · Storage)]
    S -->|sinkron tiap 5 menit| T[Android TV box<br>browser kiosk]
    T --> V[TV]
    G[GitHub Pages] -->|file aplikasi| T
    G -->|dashboard| A
```

TV menghitung jadwal sholat sendiri serta menyimpan aplikasi, pengaturan, dan media, sehingga saat internet putus yang tertunda hanya pembaruan baru.

## Mulai cepat

1. Fork repository ini.
2. Buat project Supabase, lalu jalankan [`supabase/schema.sql`](supabase/schema.sql), kemudian [`supabase/approval.sql`](supabase/approval.sql).
3. Ganti isi [`config.js`](config.js) dengan Project URL dan publishable key **milik Anda**.
4. Atur nama dan koordinat masjid di [`shared/defaults.js`](shared/defaults.js), lalu ganti logo di `assets/`.
5. Aktifkan GitHub Pages (branch `main`, folder `/`) dan workflow *Keep Supabase alive*.

Pratinjau di komputer:

```bash
npx http-server -p 8080 -c-1
```

[Panduan pemasangan](docs/installation-guide.id.md) menjelaskan TV box, pengabelan, dan pemakaian sehari-hari.

## Struktur proyek

```text
├── index.html · display.js · display.css   Tampilan TV
├── sw.js · manifest.webmanifest            Dukungan offline
├── admin/                                  Dashboard
├── shared/                                 Perhitungan jadwal dan pengaturan bawaan
├── supabase/                               Skema database dan aturan akses
├── assets/                                 Logo
└── docs/                                   Panduan dan tangkapan layar
```

## Keamanan

Publishable key memang boleh publik; data dilindungi Row Level Security. Menjalankan `approval.sql` **wajib**, karena tanpa itu akun apa pun yang terdaftar bisa mengubah tampilan TV. Lihat [SECURITY.md](SECURITY.md).

## Kontribusi

Lihat [CONTRIBUTING.md](CONTRIBUTING.md).

## Lisensi

Kode dirilis dengan [Lisensi MIT](LICENSE). Nama dan logo Al Fattah Center **tidak** termasuk di dalamnya.
