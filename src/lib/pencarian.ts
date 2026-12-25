import MiniSearch from "minisearch";
import { teksHalamanUntukCari } from "@/repositories/repositori-halaman";
import type { Halaman } from "@/types/domain";

export interface DokumenCari {
  id: string;
  judul: string;
  isi: string;
}

export function buatIndeksPencarian(halaman: Halaman[]): MiniSearch<DokumenCari> {
  const indeks = new MiniSearch<DokumenCari>({
    fields: ["judul", "isi"],
    storeFields: ["judul", "isi"],
    searchOptions: {
      boost: { judul: 2 },
      prefix: true,
      fuzzy: 0.2,
    },
  });

  indeks.addAll(
    halaman
      .filter((item) => !item.diSampah)
      .map((item) => ({
        id: item.id,
        judul: item.judul || "Tanpa judul",
        isi: teksHalamanUntukCari(item),
      })),
  );

  return indeks;
}

export function cariHalaman(
  indeks: MiniSearch<DokumenCari>,
  kueri: string,
): DokumenCari[] {
  if (!kueri.trim()) {
    return [];
  }
  return indeks.search(kueri).map((hasil) => ({
    id: String(hasil.id),
    judul: String(hasil.judul ?? ""),
    isi: String(hasil.isi ?? ""),
  }));
}
