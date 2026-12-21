<div align="center">

<img src="assets/logo.jpg" alt="Al Fattah Center logo" width="110">

# tv-afc · Mosque Digital Signage

**Offline-first prayer times and announcements for a mosque TV, managed from a phone.**

[![License: MIT](https://img.shields.io/badge/License-MIT-EE8A1C.svg)](LICENSE)
[![Keep Supabase alive](https://github.com/ighfir-maulana/tv-afc/actions/workflows/keep-alive.yml/badge.svg)](https://github.com/ighfir-maulana/tv-afc/actions/workflows/keep-alive.yml)
![Vanilla JS](https://img.shields.io/badge/JavaScript-no%20build%20step-4A2E1C.svg)
![Offline first](https://img.shields.io/badge/PWA-offline%20first-4A2E1C.svg)

[**Live display**](https://ighfir-maulana.github.io/tv-afc/) · [Installation guide (ID)](docs/installation-guide.id.md) · [Bahasa Indonesia](README.id.md)

<img src="docs/screenshots/tv-main.png" alt="Main display with clock, next prayer countdown and daily prayer times">

</div>

## Why

Mosque TVs often run on cheap Android boxes with unreliable Wi-Fi. This project keeps the schedule correct and visible without a connection, costs nothing to host, and lets non-technical volunteers update it remotely.

The interface is in Indonesian.

## Features

| Display | Administration |
|---|---|
| Prayer times calculated on the device (Kemenag RI parameters) | Phone-friendly dashboard |
| Adhan screen, iqamah countdown, quiet screen during prayer | Announcements, images, videos with date ranges |
| Gregorian and Hijri dates | Friday officers, study sessions, treasury report |
| Running text, rotating slides, Ramadan and Event modes | Sign-up with admin approval |

<table>
<tr>
<td width="65%"><img src="docs/screenshots/tv-iqamah.png" alt="Iqamah countdown screen"><br><p align="center"><sub>Iqamah countdown</sub></p></td>
<td width="35%"><img src="docs/screenshots/admin.png" alt="Admin dashboard, appearance tab"><br><p align="center"><sub>Admin dashboard</sub></p></td>
</tr>
</table>

## Architecture

```mermaid
flowchart LR
    A[Admin phone] -->|edit| S[(Supabase<br>Postgres · Auth · Storage)]
    S -->|sync every 5 min| T[Android TV box<br>kiosk browser]
    T --> V[TV]
    G[GitHub Pages] -->|app files| T
    G -->|dashboard| A
```

The display calculates prayer times itself and caches the app, settings and media, so an outage only delays new updates.

## Quick start

1. Fork this repository.
2. Create a Supabase project and run [`supabase/schema.sql`](supabase/schema.sql), then [`supabase/approval.sql`](supabase/approval.sql).
3. Replace the values in [`config.js`](config.js) with **your own** project URL and publishable key.
4. Set your mosque's name and coordinates in [`shared/defaults.js`](shared/defaults.js), and replace the logo in `assets/`.
5. Enable GitHub Pages (branch `main`, folder `/`) and the *Keep Supabase alive* workflow.

Preview locally:

```bash
npx http-server -p 8080 -c-1
```

The [installation guide](docs/installation-guide.id.md) covers the TV box, cabling and daily use.

## Project structure

```text
├── index.html · display.js · display.css   TV display
├── sw.js · manifest.webmanifest            Offline support
├── admin/                                  Dashboard
├── shared/                                 Prayer calculation and defaults
├── supabase/                               Database schema and access rules
├── assets/                                 Logo
└── docs/                                   Guide and screenshots
```

## Security

The publishable key is meant to be public; data is protected by Row Level Security. Running `approval.sql` is **mandatory**, otherwise any registered account can edit the display. See [SECURITY.md](SECURITY.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Code is released under the [MIT License](LICENSE). The Al Fattah Center name and logo are **not** covered by it.
