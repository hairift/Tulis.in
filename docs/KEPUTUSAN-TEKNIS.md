# Keputusan teknis

## TypeScript 5.9.3

Registry menandai TypeScript 7.1.2 sebagai latest. `eslint-config-next@16.5.3` mensyaratkan `typescript >=4.8.4 <6.1.0`. Proyek memakai 5.9.3.

## BlockNote MPL-2.0

Paket inti BlockNote berlisensi MPL-2.0 dan boleh dipakai pada proyek proprietary. Paket XL tidak dipasang.

## next-intl tanpa routing lokal

Bahasa disimpan di preferensi, bukan di path URL. Ini cocok untuk aplikasi local-first.

## jsdom 27.4.0

Node.js di mesin pengembangan adalah 22.18.0. jsdom 31 membutuhkan Node yang lebih baru.

## Yjs belum dipasang

Kolaborasi belum dikerjakan. Dependensi tidak dipasang sebelum dipakai.
