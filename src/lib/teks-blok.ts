interface NodeTeks {
  type?: string;
  text?: string;
  content?: NodeTeks[];
  children?: NodeTeks[];
}

function kumpulkanTeks(node: NodeTeks | undefined, keluaran: string[]): void {
  if (!node) {
    return;
  }
  if (typeof node.text === "string") {
    keluaran.push(node.text);
  }
  const anak = node.content ?? node.children ?? [];
  for (const item of anak) {
    kumpulkanTeks(item, keluaran);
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
      kumpulkanTeks(blok as NodeTeks, keluaran);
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
