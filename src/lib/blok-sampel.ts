interface BlokTeks {
  id: string;
  type: string;
  props: Record<string, string | number | boolean>;
  content: Array<{ type: "text"; text: string; styles: Record<string, never> }>;
  children: BlokTeks[];
}

function blok(
  type: string,
  text: string,
  props: Record<string, string | number | boolean> = {},
): BlokTeks {
  return {
    id: crypto.randomUUID(),
    type,
    props: {
      backgroundColor: "default",
      textColor: "default",
      textAlignment: "left",
      ...props,
    },
    content: text ? [{ type: "text", text, styles: {} }] : [],
    children: [],
  };
}

export function kontenParagraf(teks: string[]): string {
  return JSON.stringify(teks.map((item) => blok("paragraph", item)));
}

export function kontenCatatanSaya(): string {
  return JSON.stringify([
    blok("heading", "Catatan kerja hari ini", { level: 1 }),
    blok(
      "paragraph",
      "Ruang ini dipakai untuk merapikan ide, tugas, dan catatan kuliah. Semua tersimpan di perangkat ini.",
    ),
    blok("heading", "Yang perlu dikerjakan", { level: 2 }),
    blok("checkListItem", "Rapikan catatan rapat proyek", { checked: true }),
    blok("checkListItem", "Tulis ringkasan bab 3", { checked: false }),
    blok("checkListItem", "Susun daftar belanja minggu ini", { checked: false }),
    blok("heading", "Catatan cepat", { level: 2 }),
    blok(
      "bulletListItem",
      "Editor mendukung judul, daftar, checklist, kutipan, dan kode.",
    ),
    blok("bulletListItem", "Ketik / untuk menambah blok baru."),
    blok("quote", "Tulis dulu, rapikan kemudian."),
  ]);
}

export function kontenJurnal(): string {
  return JSON.stringify([
    blok("heading", "Jurnal 25 Desember", { level: 1 }),
    blok(
      "paragraph",
      "Hari ini saya menyelesaikan struktur workspace dan mulai mengisi catatan proyek. Fokus sore: merapikan daftar tugas dan membaca ulang ringkasan.",
    ),
    blok("heading", "Yang berjalan baik", { level: 2 }),
    blok("bulletListItem", "Catatan tersimpan otomatis setelah beberapa saat."),
    blok("bulletListItem", "Halaman bisa disusun bertingkat."),
    blok("heading", "Besok", { level: 2 }),
    blok("numberedListItem", "Lanjut menulis bab berikutnya."),
    blok("numberedListItem", "Cek daftar tugas di papan status."),
  ]);
}

export function kontenProyek(): string {
  return JSON.stringify([
    blok("heading", "Proyek Tulis.in", { level: 1 }),
    blok(
      "paragraph",
      "Halaman induk untuk catatan proyek. Subhalaman di bilah sisi berisi riset, keputusan, dan daftar tugas.",
    ),
    blok("heading", "Tujuan", { level: 2 }),
    blok(
      "paragraph",
      "Membangun workspace menulis yang tenang, local-first, dan bisa dipersonalisasi.",
    ),
    blok("heading", "Tautan", { level: 2 }),
    blok("bulletListItem", "Buka subhalaman Riset untuk catatan bacaan."),
    blok("bulletListItem", "Buka Daftar tugas untuk melihat papan status."),
  ]);
}

export function kontenRiset(): string {
  return JSON.stringify([
    blok("heading", "Riset antarmuka", { level: 1 }),
    blok(
      "paragraph",
      "Arah visual: kanvas putih, bilah sisi abu muda, dan aksen biru untuk tindakan utama.",
    ),
    blok("bulletListItem", "Utamakan keterbacaan teks panjang."),
    blok("bulletListItem", "Jangan menaruh kontrol yang tidak berfungsi."),
    blok("codeBlock", "pnpm dev", { language: "bash" }),
  ]);
}

export function kontenKuliah(): string {
  return JSON.stringify([
    blok("heading", "Catatan kuliah", { level: 1 }),
    blok("heading", "Basis data", { level: 2 }),
    blok(
      "paragraph",
      "Normalisasi mengurangi duplikasi. Indeks mempercepat pencarian, tetapi menambah biaya tulis.",
    ),
    blok("heading", "Yang perlu diulang", { level: 2 }),
    blok("checkListItem", "Latihan query JOIN", { checked: false }),
    blok("checkListItem", "Ringkas perbedaan OLTP dan OLAP", { checked: true }),
  ]);
}
