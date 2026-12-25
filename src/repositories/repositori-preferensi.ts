import { dapatkanBasisData } from "@/repositories/basis-data";
import {
  PREFERENSI_DEFAULT,
  type PreferensiPengguna,
} from "@/types/domain";

const KUNCI_LOKAL = "tulis-preferensi";

export function bacaPreferensiLokal(): PreferensiPengguna {
  if (typeof localStorage === "undefined") {
    return PREFERENSI_DEFAULT;
  }
  try {
    const mentah = localStorage.getItem(KUNCI_LOKAL);
    if (!mentah) {
      return PREFERENSI_DEFAULT;
    }
    return { ...PREFERENSI_DEFAULT, ...(JSON.parse(mentah) as PreferensiPengguna) };
  } catch {
    return PREFERENSI_DEFAULT;
  }
}

export function tulisPreferensiLokal(preferensi: PreferensiPengguna): void {
  localStorage.setItem(KUNCI_LOKAL, JSON.stringify(preferensi));
}

export async function muatPreferensi(): Promise<PreferensiPengguna> {
  const db = dapatkanBasisData();
  const tersimpan = await db.preferensi.get("utama");
  if (tersimpan) {
    const gabungan = { ...PREFERENSI_DEFAULT, ...tersimpan };
    tulisPreferensiLokal(gabungan);
    return gabungan;
  }
  const awal = bacaPreferensiLokal();
  await db.preferensi.put(awal);
  return awal;
}

export async function simpanPreferensi(
  perubahan: Partial<PreferensiPengguna>,
): Promise<PreferensiPengguna> {
  const saatIni = await muatPreferensi();
  const berikutnya = { ...saatIni, ...perubahan, id: "utama" as const };
  await dapatkanBasisData().preferensi.put(berikutnya);
  tulisPreferensiLokal(berikutnya);
  return berikutnya;
}
