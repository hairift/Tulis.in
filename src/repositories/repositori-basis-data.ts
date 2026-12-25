import { dapatkanBasisData } from "@/repositories/basis-data";
import { buatId, sekarangIso } from "@/lib/id";
import type {
  BarisBasisData,
  BasisData,
  JenisTampilanBasisData,
  PropertiBasisData,
} from "@/types/domain";

function propertiAwal(): PropertiBasisData[] {
  return [
    { id: buatId(), nama: "Nama", jenis: "teks", opsi: [] },
    {
      id: buatId(),
      nama: "Status",
      jenis: "status",
      opsi: [
        { id: buatId(), nama: "Belum mulai", warna: "#5F6368" },
        { id: buatId(), nama: "Berjalan", warna: "#1A73E8" },
        { id: buatId(), nama: "Selesai", warna: "#188038" },
      ],
    },
    { id: buatId(), nama: "Selesai", jenis: "centang", opsi: [] },
    { id: buatId(), nama: "Tanggal", jenis: "tanggal", opsi: [] },
  ];
}

export async function daftarBasisData(): Promise<BasisData[]> {
  return dapatkanBasisData().basisData.toArray();
}

export async function dapatkanBasisDataMenurutHalaman(
  idHalaman: string,
): Promise<BasisData | undefined> {
  return dapatkanBasisData().basisData.where("idHalaman").equals(idHalaman).first();
}

export async function buatBasisData(idHalaman: string, judul: string): Promise<BasisData> {
  const waktu = sekarangIso();
  const properti = propertiAwal();
  const propertiNama = properti[0];
  const barisAwal: BarisBasisData = {
    id: buatId(),
    nilai: propertiNama ? { [propertiNama.id]: "" } : {},
    dibuatPada: waktu,
    diubahPada: waktu,
  };
  const basis: BasisData = {
    id: buatId(),
    idHalaman,
    judul,
    properti,
    baris: [barisAwal],
    tampilanAktif: "tabel",
    dibuatPada: waktu,
    diubahPada: waktu,
  };
  await dapatkanBasisData().basisData.add(basis);
  return basis;
}

export async function simpanBasisData(basis: BasisData): Promise<void> {
  await dapatkanBasisData().basisData.put({
    ...basis,
    diubahPada: sekarangIso(),
  });
}

export async function ubahTampilan(
  id: string,
  tampilan: JenisTampilanBasisData,
): Promise<void> {
  await dapatkanBasisData().basisData.update(id, {
    tampilanAktif: tampilan,
    diubahPada: sekarangIso(),
  });
}
