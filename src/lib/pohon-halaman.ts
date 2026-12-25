import type { Halaman } from "@/types/domain";

export function akanMembuatSiklus(
  idHalaman: string,
  idIndukBaru: string | null,
  daftar: Pick<Halaman, "id" | "idInduk">[],
): boolean {
  if (idIndukBaru === null) {
    return false;
  }
  if (idIndukBaru === idHalaman) {
    return true;
  }

  const petaInduk = new Map(daftar.map((item) => [item.id, item.idInduk]));
  let saatIni: string | null = idIndukBaru;
  const terlihat = new Set<string>();

  while (saatIni) {
    if (saatIni === idHalaman) {
      return true;
    }
    if (terlihat.has(saatIni)) {
      return true;
    }
    terlihat.add(saatIni);
    saatIni = petaInduk.get(saatIni) ?? null;
  }

  return false;
}

export function kumpulkanKeturunan(
  idHalaman: string,
  daftar: Pick<Halaman, "id" | "idInduk">[],
): string[] {
  const anak = daftar.filter((item) => item.idInduk === idHalaman);
  return anak.flatMap((item) => [item.id, ...kumpulkanKeturunan(item.id, daftar)]);
}

export function urutkanSaudara(
  daftar: Halaman[],
  idInduk: string | null,
): Halaman[] {
  return daftar
    .filter((item) => item.idInduk === idInduk && !item.diSampah)
    .sort((a, b) => a.urutan - b.urutan || a.judul.localeCompare(b.judul));
}
