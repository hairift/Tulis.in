# Memperbarui galeri

Jalankan dari akar proyek di PowerShell. Pastikan port 3187 kosong agar Playwright memulai build terbaru.

```powershell
pnpm build
$env:CAPTURE_SCREENSHOTS = "1"
pnpm exec playwright test tests/e2e/tangkap-layar.spec.ts --project=chromium
Remove-Item Env:CAPTURE_SCREENSHOTS
```

Chromium menggunakan profil sementara dengan data contoh. Enam gambar desktop berukuran 1360 × 880 piksel. Pratinjau ponsel berukuran 390 × 844 piksel.

Setiap nama gambar memuat 12 karakter pertama SHA-256 dari berkas PNG. Ketika gambar berubah, Playwright memperbarui tautan di README utama dan menghapus versi sebelumnya setelah seluruh layar berhasil ditangkap. Sertakan README dan perubahan di folder ini dalam commit yang sama.

Jalankan `pnpm test` untuk memeriksa kesesuaian nama berkas, isi gambar, dan tautan. Pemeriksaan akan gagal jika ada PNG yang tidak digunakan.
