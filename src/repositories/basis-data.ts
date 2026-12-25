import Dexie, { type Table } from "dexie";
import type {
  BasisData,
  CuplikanHalaman,
  Halaman,
  PreferensiPengguna,
  RekamanPencarian,
  Workspace,
} from "@/types/domain";

export class BasisDataTulis extends Dexie {
  workspace!: Table<Workspace, string>;
  halaman!: Table<Halaman, string>;
  cuplikan!: Table<CuplikanHalaman, string>;
  basisData!: Table<BasisData, string>;
  preferensi!: Table<PreferensiPengguna, string>;
  pencarian!: Table<RekamanPencarian, string>;

  constructor() {
    super("tulis-in");
    this.version(1).stores({
      workspace: "id, nama, diubahPada",
      halaman:
        "id, idWorkspace, idInduk, favorit, dipin, diSampah, diubahPada, terakhirDibukaPada",
      cuplikan: "id, idHalaman, disimpanPada",
      basisData: "id, idHalaman, diubahPada",
      preferensi: "id",
      pencarian: "id, dicariPada",
    });
  }
}

let instansi: BasisDataTulis | null = null;

export function dapatkanBasisData(): BasisDataTulis {
  if (typeof indexedDB === "undefined") {
    throw new Error("IndexedDB tidak tersedia di lingkungan ini.");
  }
  if (!instansi) {
    instansi = new BasisDataTulis();
  }
  return instansi;
}

export function resetInstansiBasisDataUntukUji(): void {
  instansi = null;
}
