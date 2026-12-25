# Tangkapan layar

Gambar di folder ini dihasilkan ulang dari aplikasi yang berjalan di `http://localhost:3000`.

Perbarui dengan:

```bash
$env:CAPTURE_SCREENSHOTS=1
pnpm exec playwright test tests/e2e/tangkap-layar.spec.ts --project=chromium
```

Data di dalam pratinjau memakai data sampel lokal, bukan data pengguna sungguhan.