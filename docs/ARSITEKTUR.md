# Arsitektur

Tulis.in adalah aplikasi Next.js App Router yang hampir seluruhnya berjalan di klien.

## Alur data

1. `AplikasiTulis` memuat workspace dari IndexedDB melalui Dexie.
2. Perubahan judul dan editor diantrekan per halaman selama 400 ms. Navigasi menunggu penyimpanan. Perubahan dan cuplikan disimpan dalam satu transaksi Dexie.
3. Preferensi ditulis ke IndexedDB dan `localStorage`.
4. Pencarian membangun indeks MiniSearch dari judul dan teks blok.

## Mengapa Cache Components dimatikan

`cacheComponents` dan `partialPrefetching` belum didukung pada static export. Hosting gratis untuk aplikasi inti lebih mudah jika kelak memakai `output: 'export'`.

## Mengapa URL memakai query

ID halaman dibuat di peramban. Rute dinamis Next.js membutuhkan `generateStaticParams` pada static export. Query `?halaman=` menjaga muat ulang tanpa server.

## Batas saat ini

Tidak ada backend. Tidak ada autentikasi. Tidak ada sinkronisasi.
