<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./public/brand/logo-utama-gelap.svg">
    <img src="./public/brand/logo-utama.svg" width="245" height="65" alt="Tulis.in">
  </picture>
</p>

<p align="center">Catatan, halaman proyek, dan papan tugas di peramban Anda.</p>

<p align="center">
  <a href="./CHANGELOG.md"><img alt="Versi 0.3.0" src="https://img.shields.io/badge/versi-0.3.0-205BD8?logo=semver&logoColor=white"></a>
  <a href="https://github.com/hairift/Tulis.in/actions/workflows/quality.yml"><img alt="Pemeriksaan kode" src="https://github.com/hairift/Tulis.in/actions/workflows/quality.yml/badge.svg"></a>
  <a href="./LICENSE"><img alt="Lisensi proprietary" src="https://img.shields.io/badge/lisensi-proprietary-526075"></a>
</p>

## Mengenal Tulis.in

Buat halaman untuk setiap mata kuliah, susun subhalaman per topik, lalu buka kembali catatan terakhir dari Beranda. Tekan **Ctrl+K** atau **⌘K** untuk mencari judul dan isi catatan. Tekan **Enter** untuk membuka hasil pertama.

Tulis.in menyimpan data di **IndexedDB** pada profil peramban yang Anda gunakan. Ekspor cadangan JSON melalui Pengaturan sebelum berpindah perangkat, mengganti alamat aplikasi, atau menghapus data situs. Belum ada sinkronisasi cloud.

## Galeri

Klik gambar untuk melihat ukuran penuh. Semua contoh memakai data bawaan.

| Beranda terang | Beranda gelap |
| :---: | :---: |
| ![Daftar halaman dan favorit](./docs/screenshots/01-workspace-terang-e628b1b8a529.png) | ![Beranda dengan tema gelap](./docs/screenshots/02-workspace-gelap-3b59f4ad0b06.png) |
| **Editor blok** | **Papan tugas** |
| ![Catatan kerja dan daftar centang](./docs/screenshots/03-halaman-editor-cb931144832b.png) | ![Tugas per status](./docs/screenshots/06-papan-d4a04188b4a1.png) |
| **Pengaturan tampilan** | **Menu halaman** |
| ![Pilihan tema dan warna](./docs/screenshots/04-pengaturan-preset-df59e9e693b8.png) | ![Opsi halaman di bilah sisi](./docs/screenshots/05-menu-bilah-sisi-62b7a81d1bf0.png) |

<details>
<summary>Lihat Beranda di ponsel</summary>
<p align="center"><img src="./docs/screenshots/07-ponsel-ae8bb98c04f3.png" alt="Tampilan Beranda selebar 390 piksel" width="320"></p>
</details>

## Mulai mengembangkan

Gunakan Node.js 22 dan pnpm 10.19.0.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Buka alamat yang ditampilkan di terminal. Untuk memeriksa build produksi, jalankan perintah berikut secara berurutan.

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e
```

## Dokumentasi

| Kebutuhan | Panduan |
| --- | --- |
| Menulis, memulihkan versi, dan mengelola tugas | [Panduan pengguna](./docs/PANDUAN-PENGGUNA.md) · [Basis data](./docs/BASIS-DATA.md) |
| Mengatur tampilan | [Sistem desain](./docs/DESIGN-SYSTEM.md) · [Personalisasi](./docs/PERSONALISASI.md) |
| Menjalankan dan menguji aplikasi | [Instalasi](./docs/INSTALASI.md) · [Pengujian](./docs/PENGUJIAN.md) · [Memperbarui galeri](./docs/screenshots/README.md) |
| Memahami proyek | [Arsitektur](./docs/ARSITEKTUR.md) · [Status pengembangan](./docs/STATUS-PENGEMBANGAN.md) · [Catatan perubahan](./CHANGELOG.md) |

© 2026 [Muhammad Arif Triyana](https://github.com/hairift) · [Lisensi proprietary](./LICENSE)
