import { dapatkanBasisData } from "@/repositories/basis-data";
import { buatId, sekarangIso } from "@/lib/id";
import { akanMembuatSiklus, kumpulkanKeturunan } from "@/lib/pohon-halaman";
import { ekstrakTeksDariKonten, KONTEN_KOSONG } from "@/lib/teks-blok";
import type { Halaman } from "@/types/domain";

function normalisasiHalaman(halaman: Halaman): Halaman {
  return { ...halaman, terkunci: halaman.terkunci ?? false };
}

export async function daftarHalaman(idWorkspace: string): Promise<Halaman[]> {
  const daftar = await dapatkanBasisData()
    .halaman.where("idWorkspace")
    .equals(idWorkspace)
    .toArray();
  return daftar.map(normalisasiHalaman);
}

export async function dapatkanHalaman(id: string): Promise<Halaman | undefined> {
  const halaman = await dapatkanBasisData().halaman.get(id);
  return halaman ? normalisasiHalaman(halaman) : undefined;
}

export async function buatHalaman(input: {
  idWorkspace: string;
  idInduk?: string | null;
  judul?: string;
}): Promise<Halaman> {
  const db = dapatkanBasisData();
  const idInduk = input.idInduk ?? null;
  const saudara = (await daftarHalaman(input.idWorkspace)).filter(
    (item) => item.idInduk === idInduk && !item.diSampah,
  );
  const waktu = sekarangIso();
  const halaman: Halaman = {
    id: buatId(),
    idWorkspace: input.idWorkspace,
    idInduk,
    judul: input.judul?.trim() || "",
    ikon: "description",
    sampul: "",
    urutan: saudara.length,
    favorit: false,
    dipin: false,
    diSampah: false,
    dihapusPada: null,
    kontenJson: KONTEN_KOSONG,
    dibuatPada: waktu,
    diubahPada: waktu,
    terakhirDibukaPada: waktu,
    terkunci: false,
  };
  await db.halaman.add(halaman);
  return halaman;
}

export async function perbaruiHalaman(
  id: string,
  perubahan: Partial<
    Pick<
      Halaman,
      | "judul"
      | "ikon"
      | "sampul"
      | "kontenJson"
      | "favorit"
      | "dipin"
      | "urutan"
      | "idInduk"
      | "terkunci"
    >
  >,
): Promise<void> {
  const db = dapatkanBasisData();
  const halaman = await db.halaman.get(id);
  if (!halaman) {
    throw new Error("Halaman tidak ditemukan.");
  }

  if (perubahan.idInduk !== undefined) {
    const semua = await daftarHalaman(halaman.idWorkspace);
    if (akanMembuatSiklus(id, perubahan.idInduk, semua)) {
      throw new Error("Pemindahan halaman akan membuat siklus induk.");
    }
  }

  await db.halaman.update(id, {
    ...perubahan,
    diubahPada: sekarangIso(),
  });
}

export async function tandaiDibuka(id: string): Promise<void> {
  await dapatkanBasisData().halaman.update(id, {
    terakhirDibukaPada: sekarangIso(),
  });
}

export async function pindahkanKeSampah(id: string): Promise<void> {
  const db = dapatkanBasisData();
  const halaman = await db.halaman.get(id);
  if (!halaman) {
    return;
  }
  const semua = await daftarHalaman(halaman.idWorkspace);
  const ids = [id, ...kumpulkanKeturunan(id, semua)];
  const waktu = sekarangIso();
  await db.transaction("rw", db.halaman, async () => {
    for (const idTarget of ids) {
      await db.halaman.update(idTarget, {
        diSampah: true,
        dihapusPada: waktu,
        diubahPada: waktu,
      });
    }
  });
}

export async function pulihkanDariSampah(id: string): Promise<void> {
  const db = dapatkanBasisData();
  const halaman = await db.halaman.get(id);
  if (!halaman) {
    return;
  }
  const semua = await daftarHalaman(halaman.idWorkspace);
  const ids = [id, ...kumpulkanKeturunan(id, semua)];
  const waktu = sekarangIso();
  await db.transaction("rw", db.halaman, async () => {
    for (const idTarget of ids) {
      await db.halaman.update(idTarget, {
        diSampah: false,
        dihapusPada: null,
        diubahPada: waktu,
      });
    }
  });
}

export async function hapusPermanen(id: string): Promise<void> {
  const db = dapatkanBasisData();
  const halaman = await db.halaman.get(id);
  if (!halaman) {
    return;
  }
  const semua = await daftarHalaman(halaman.idWorkspace);
  const ids = [id, ...kumpulkanKeturunan(id, semua)];
  await db.transaction("rw", db.halaman, db.cuplikan, db.basisData, async () => {
    await db.halaman.bulkDelete(ids);
    const cuplikan = await db.cuplikan.where("idHalaman").anyOf(ids).toArray();
    await db.cuplikan.bulkDelete(cuplikan.map((item) => item.id));
    const basis = await db.basisData.where("idHalaman").anyOf(ids).toArray();
    await db.basisData.bulkDelete(basis.map((item) => item.id));
  });
}

export async function duplikatHalaman(id: string): Promise<Halaman> {
  const sumber = await dapatkanHalaman(id);
  if (!sumber) {
    throw new Error("Halaman tidak ditemukan.");
  }
  const salinan = await buatHalaman({
    idWorkspace: sumber.idWorkspace,
    idInduk: sumber.idInduk,
    judul: sumber.judul ? `${sumber.judul} (salinan)` : "",
  });
  await perbaruiHalaman(salinan.id, {
    ikon: sumber.ikon,
    sampul: sumber.sampul,
    kontenJson: sumber.kontenJson,
  });
  return (await dapatkanHalaman(salinan.id)) ?? salinan;
}

export async function simpanCuplikan(halaman: Halaman): Promise<void> {
  const db = dapatkanBasisData();
  await db.cuplikan.add({
    id: buatId(),
    idHalaman: halaman.id,
    judul: halaman.judul,
    kontenJson: halaman.kontenJson,
    disimpanPada: sekarangIso(),
  });

  const semua = await db.cuplikan
    .where("idHalaman")
    .equals(halaman.id)
    .sortBy("disimpanPada");
  if (semua.length > 30) {
    const kelebihan = semua.slice(0, semua.length - 30);
    await db.cuplikan.bulkDelete(kelebihan.map((item) => item.id));
  }
}

export async function daftarCuplikan(idHalaman: string) {
  const daftar = await dapatkanBasisData()
    .cuplikan.where("idHalaman")
    .equals(idHalaman)
    .toArray();
  return daftar.sort((a, b) => b.disimpanPada.localeCompare(a.disimpanPada));
}

export function teksHalamanUntukCari(halaman: Halaman): string {
  return `${halaman.judul} ${ekstrakTeksDariKonten(halaman.kontenJson)}`.trim();
}
