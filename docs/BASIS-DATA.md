# Basis data

Setiap halaman bisa memiliki satu basis data lokal. Pilih **Buat basis data** dari bilah aksi halaman. Jika sudah tersedia, tombol berubah menjadi **Buka basis data**.

| Tampilan | Kegunaan |
| --- | --- |
| Tabel | Mengubah nama, status, centang selesai, dan tanggal |
| Papan | Menambah tugas, mengedit namanya, dan memindahkannya dengan memilih status pada kartu |
| Daftar dan galeri | Meninjau baris berdasarkan nama |
| Kalender | Melihat tugas bulan ini dan daftar tugas tanpa tanggal |

Gunakan **Cari baris** untuk menyaring tampilan. **Ekspor CSV** mengunduh semua baris, termasuk yang tidak sedang ditampilkan.

Data contoh **Daftar tugas** memiliki kolom tambahan Jam dan Menit. Di tabel, Menit dihitung dengan `prop("Jam") * 60`. Kolom status dan centang selesai berdiri sendiri. Relasi dan rollup antar basis data belum tersedia.
