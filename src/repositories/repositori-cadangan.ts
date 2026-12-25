import { dapatkanBasisData } from "@/repositories/basis-data";
import { skemaCadangan, VERSI_CADANGAN, type BerkasCadangan } from "@/schemas/cadangan";
import { sekarangIso } from "@/lib/id";
import type { BasisData, Halaman, PreferensiPengguna } from "@/types/domain";

export async function buatCadangan(): Promise<BerkasCadangan> {
  const db = dapatkanBasisData();
  return {
    versi: VERSI_CADANGAN,
    dieksporPada: sekarangIso(),
    aplikasi: "Tulis.in",
    workspace: await db.workspace.toArray(),
    halaman: await db.halaman.toArray(),
    basisData: await db.basisData.toArray(),
    preferensi: (await db.preferensi.get("utama")) ?? null,
  };
}

export function validasiCadangan(data: unknown): BerkasCadangan {
  return skemaCadangan.parse(data);
}

export async function pulihkanCadangan(data: unknown): Promise<void> {
  const cadangan = validasiCadangan(data);
  const db = dapatkanBasisData();
  await db.transaction(
    "rw",
    [db.workspace, db.halaman, db.basisData, db.preferensi, db.cuplikan, db.pencarian],
    async () => {
      await db.workspace.clear();
      await db.halaman.clear();
      await db.basisData.clear();
      await db.cuplikan.clear();
      await db.pencarian.clear();
      await db.workspace.bulkAdd(cadangan.workspace);
      const halaman: Halaman[] = cadangan.halaman.map((item) => ({
        ...item,
        terkunci: item.terkunci ?? false,
      }));
      await db.halaman.bulkAdd(halaman);
      if (cadangan.basisData.length > 0) {
        await db.basisData.bulkAdd(cadangan.basisData as BasisData[]);
      }
      if (cadangan.preferensi) {
        await db.preferensi.put(cadangan.preferensi as PreferensiPengguna);
      }
    },
  );
}
