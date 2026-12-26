# Memperbarui galeri

Jalankan dari akar proyek di PowerShell. Pastikan port 3187 kosong agar Playwright memulai build terbaru.

```powershell
pnpm build
$env:CAPTURE_SCREENSHOTS = "1"
pnpm exec playwright test tests/e2e/tangkap-layar.spec.ts --project=chromium
Remove-Item Env:CAPTURE_SCREENSHOTS
```

Chromium menggunakan profil sementara dengan data contoh. Enam gambar desktop berukuran 1360 × 880 piksel. Pratinjau ponsel berukuran 390 × 844 piksel.
