# Pengujian

Gunakan Node.js 22 dan pnpm 10.19.0. Dari akar proyek, jalankan pemeriksaan berikut.

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm exec playwright install chromium
pnpm build
pnpm test:e2e
```

## Cakupan

- Vitest memeriksa pohon halaman, rumus, kunci terjemahan, kontras tema, ekstraksi teks, dan perlindungan data pribadi saat aplikasi dimuat ulang.
- Playwright menjalankan build produksi di `127.0.0.1:3187`. Kosongkan port tersebut sebelum menjalankan tes. Jalankan kembali `pnpm build` setiap kali kode berubah.
- Skenario Chromium dijalankan pada desktop dan emulasi Pixel 7. Pengujian meliputi simpan dan muat ulang, kunci halaman, tema, navigasi, palet perintah, impor Markdown, riwayat, favorit, tugas, dan Beranda luring.
- [Galeri dokumentasi](./screenshots/README.md) dibuat terpisah menggunakan data contoh. Tes galeri dilewati kecuali variabel `CAPTURE_SCREENSHOTS` diaktifkan untuk Chromium.

Pengujian perangkat fisik, Safari, Firefox, dan pemulihan seluruh workspace dalam kondisi luring belum tercakup.
