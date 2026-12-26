function kumpulkanTeks(node: unknown, keluaran: string[]): void {
  if (Array.isArray(node)) {
    for (const anak of node) kumpulkanTeks(anak, keluaran);
    return;
  }
  if (!node || typeof node !== "object") return;
  if ("text" in node && typeof node.text === "string") keluaran.push(node.text);
  for (const kunci of ["content", "children", "rows", "cells"] as const) {
    if (kunci in node) kumpulkanTeks(Reflect.get(node, kunci), keluaran);
  }
}

export function ekstrakTeksDariKonten(kontenJson: string): string {
  try {
    const parsed: unknown = JSON.parse(kontenJson);
    if (!Array.isArray(parsed)) {
      return "";
    }
    const keluaran: string[] = [];
    for (const blok of parsed) {
      kumpulkanTeks(blok, keluaran);
    }
    return keluaran.join(" ").replace(/\s+/g, " ").trim();
  } catch {
    return "";
  }
}

export function hitungKata(teks: string): number {
  if (!teks.trim()) {
    return 0;
  }
  return teks.trim().split(/\s+/).length;
}

export function perkiraanMenitBaca(jumlahKata: number): number {
  return Math.max(1, Math.ceil(jumlahKata / 200));
}

export const KONTEN_KOSONG = JSON.stringify([
  {
    type: "paragraph",
    content: [],
  },
]);
