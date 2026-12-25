const POLA_HEX = /^#([0-9a-fA-F]{6})$/;

export function adalahHex(nilai: string): boolean {
  return POLA_HEX.test(nilai);
}

export function normalkanHex(nilai: string): string | null {
  const dipangkas = nilai.trim();
  if (!adalahHex(dipangkas)) {
    return null;
  }
  return dipangkas.toUpperCase();
}

function saluranKeLinear(saluran: number): number {
  const nilai = saluran / 255;
  return nilai <= 0.03928 ? nilai / 12.92 : ((nilai + 0.055) / 1.055) ** 2.4;
}

export function luminansiRelatif(hex: string): number {
  const bersih = hex.replace("#", "");
  const r = Number.parseInt(bersih.slice(0, 2), 16);
  const g = Number.parseInt(bersih.slice(2, 4), 16);
  const b = Number.parseInt(bersih.slice(4, 6), 16);
  return (
    0.2126 * saluranKeLinear(r) +
    0.7152 * saluranKeLinear(g) +
    0.0722 * saluranKeLinear(b)
  );
}

export function rasioKontras(latar: string, teks: string): number {
  const l1 = luminansiRelatif(latar);
  const l2 = luminansiRelatif(teks);
  const lebihTerang = Math.max(l1, l2);
  const lebihGelap = Math.min(l1, l2);
  return (lebihTerang + 0.05) / (lebihGelap + 0.05);
}

export function lulusKontrasTeks(latar: string, teks: string): boolean {
  return rasioKontras(latar, teks) >= 4.5;
}
