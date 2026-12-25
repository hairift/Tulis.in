<p align="center">
  <img src="./public/brand/logo-utama.svg" alt="Logo Tulis.in" width="168" height="32" />
</p>

# Tulis.in

Your thoughts, your space.

![Lisensi proprietary](https://img.shields.io/badge/lisensi-proprietary-lightgrey)
![Versi](https://img.shields.io/badge/versi-0.2.0-blue)
![Next.js](https://img.shields.io/badge/Next.js-16.5.3-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-blue)

## Tangkapan layar

Pratinjau diperbarui dari build terbaru ([cara memperbarui](./docs/screenshots/README.md)).

| Layar | Pratinjau |
| --- | --- |
| Workspace terang | ![Workspace terang](./docs/screenshots/01-workspace-terang.png) |
| Workspace gelap | ![Workspace gelap](./docs/screenshots/02-workspace-gelap.png) |
| Halaman & editor | ![Editor](./docs/screenshots/03-halaman-editor.png) |
| Pengaturan & preset tema (Arus, Rona, …) | ![Pengaturan](./docs/screenshots/04-pengaturan-preset.png) |
| Menu ⋮ di bilah sisi | ![Menu bilah sisi](./docs/screenshots/05-menu-bilah-sisi.png) |

## Ringkasan

Tulis.in adalah workspace catatan **local-first**: halaman bersarang, editor blok, basis data sederhana, dan data tersimpan di perangkat Anda.

## Fitur utama

- Bilah sisi dengan **⋮** dan **klik kanan** (favorit, duplikat, sampah) pada setiap halaman
- **Kunci halaman** tersimpan di IndexedDB (judul & editor terkunci sampai dibuka)
- Bilah atas: pencarian, **ganti tema**, status simpan
- Preset tema visual (Bawaan, Kertas, Arsip, **Arus**, **Rona**) + penyesuaian warna
- Dialog konfirmasi dalam aplikasi (bukan popup peramban)
- Markdown, palet `Ctrl+K`, sampah, cadangan JSON, PWA dasar

## Mulai cepat

```bash
pnpm install
pnpm dev
```

Buka `http://localhost:3000`.

## Pengujian

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
```

## Dokumentasi

| Dokumen | Isi |
| --- | --- |
| [PANDUAN-PENGGUNA.md](./docs/PANDUAN-PENGGUNA.md) | Cara pakai |
| [STATUS-PENGEMBANGAN.md](./docs/STATUS-PENGEMBANGAN.md) | Progres fitur |
| [CHANGELOG.md](./CHANGELOG.md) | Catatan rilis |
| [ARSITEKTUR.md](./docs/ARSITEKTUR.md) | Arsitektur teknis |

## Lisensi & pemilik

Proprietary · © 2026 **Muhammad Arif Triyana** · [LICENSE](./LICENSE)  
Repositori: [github.com/hairift/Tulis.in](https://github.com/hairift/Tulis.in)