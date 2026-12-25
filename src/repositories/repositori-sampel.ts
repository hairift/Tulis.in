import { dapatkanBasisData } from "@/repositories/basis-data";
import { buatId, sekarangIso } from "@/lib/id";
import {
  kontenCatatanSaya,
  kontenJurnal,
  kontenKuliah,
  kontenProyek,
  kontenRiset,
} from "@/lib/blok-sampel";
import type { BarisBasisData, BasisData, Halaman, Workspace } from "@/types/domain";

function halamanDasar(
  idWorkspace: string,
  judul: string,
  kontenJson: string,
  opsi: Partial<Halaman> = {},
): Halaman {
  const waktu = sekarangIso();
  return {
    id: buatId(),
    idWorkspace,
    idInduk: null,
    judul,
    ikon: "description",
    sampul: "",
    urutan: 0,
    favorit: false,
    dipin: false,
    diSampah: false,
    dihapusPada: null,
    kontenJson,
    dibuatPada: waktu,
    diubahPada: waktu,
    terakhirDibukaPada: waktu,
    terkunci: false,
    ...opsi,
  };
}

export async function workspaceMasihKosong(idWorkspace: string): Promise<boolean> {
  const halaman = await dapatkanBasisData()
    .halaman.where("idWorkspace")
    .equals(idWorkspace)
    .toArray();
  if (halaman.length !== 1) {
    return false;
  }
  const satu = halaman[0];
  return Boolean(satu && satu.judul === "Catatan saya" && !satu.kontenJson.includes("Catatan kerja"));
}

export async function muatDataSampel(workspace: Workspace): Promise<void> {
  const db = dapatkanBasisData();
  const waktu = sekarangIso();

  const catatan = halamanDasar(workspace.id, "Catatan saya", kontenCatatanSaya(), {
    ikon: "edit_note",
    favorit: true,
    urutan: 0,
    sampul: "#E8F0FE",
  });
  const jurnal = halamanDasar(workspace.id, "Jurnal harian", kontenJurnal(), {
    ikon: "menu_book",
    urutan: 1,
  });
  const proyek = halamanDasar(workspace.id, "Proyek Tulis.in", kontenProyek(), {
    ikon: "folder",
    dipin: true,
    urutan: 2,
    sampul: "#F1F3F4",
  });
  const riset = halamanDasar(workspace.id, "Riset antarmuka", kontenRiset(), {
    idInduk: proyek.id,
    ikon: "search",
    urutan: 0,
  });
  const kuliah = halamanDasar(workspace.id, "Catatan kuliah", kontenKuliah(), {
    ikon: "school",
    favorit: true,
    urutan: 3,
  });
  const tugas = halamanDasar(
    workspace.id,
    "Daftar tugas",
    JSON.stringify([
      {
        id: buatId(),
        type: "paragraph",
        props: {
          backgroundColor: "default",
          textColor: "default",
          textAlignment: "left",
        },
        content: [
          {
            type: "text",
            text: "Papan ini berisi contoh tugas. Ubah status untuk melihat kartu berpindah kolom.",
            styles: {},
          },
        ],
        children: [],
      },
    ]),
    { ikon: "checklist", urutan: 4 },
  );

  const idNama = buatId();
  const idStatus = buatId();
  const idSelesai = buatId();
  const idTanggal = buatId();
  const idJam = buatId();
  const idRumus = buatId();
  const opsiBelum = buatId();
  const opsiJalan = buatId();
  const opsiSelesai = buatId();

  const baris = (
    nama: string,
    status: string,
    selesai: boolean,
    tanggal: string,
    jam: number,
  ): BarisBasisData => ({
    id: buatId(),
    nilai: {
      [idNama]: nama,
      [idStatus]: status,
      [idSelesai]: selesai,
      [idTanggal]: tanggal,
      [idJam]: jam,
    },
    dibuatPada: waktu,
    diubahPada: waktu,
  });

  const basis: BasisData = {
    id: buatId(),
    idHalaman: tugas.id,
    judul: "Daftar tugas",
    properti: [
      { id: idNama, nama: "Nama", jenis: "teks", opsi: [] },
      {
        id: idStatus,
        nama: "Status",
        jenis: "status",
        opsi: [
          { id: opsiBelum, nama: "Belum mulai", warna: "#5F6368" },
          { id: opsiJalan, nama: "Berjalan", warna: "#1A73E8" },
          { id: opsiSelesai, nama: "Selesai", warna: "#188038" },
        ],
      },
      { id: idSelesai, nama: "Selesai", jenis: "centang", opsi: [] },
      { id: idTanggal, nama: "Tanggal", jenis: "tanggal", opsi: [] },
      { id: idJam, nama: "Jam", jenis: "angka", opsi: [] },
      {
        id: idRumus,
        nama: "Menit",
        jenis: "rumus",
        opsi: [],
        rumus: 'prop("Jam") * 60',
      },
    ],
    baris: [
      baris("Rapikan catatan rapat", "Selesai", true, "2026-12-24", 1),
      baris("Tulis ringkasan bab 3", "Berjalan", false, "2026-12-25", 2),
      baris("Susun daftar belanja", "Belum mulai", false, "2026-12-26", 1),
      baris("Baca ulang jurnal", "Berjalan", false, "2026-12-27", 1),
    ],
    tampilanAktif: "papan",
    dibuatPada: waktu,
    diubahPada: waktu,
  };

  await db.transaction("rw", db.halaman, db.basisData, db.workspace, async () => {
    const lama = await db.halaman.where("idWorkspace").equals(workspace.id).toArray();
    await db.halaman.bulkDelete(lama.map((item) => item.id));
    const basisLama = await db.basisData.toArray();
    const idLama = new Set(lama.map((item) => item.id));
    await db.basisData.bulkDelete(
      basisLama.filter((item) => idLama.has(item.idHalaman)).map((item) => item.id),
    );
    await db.halaman.bulkAdd([catatan, jurnal, proyek, riset, kuliah, tugas]);
    await db.basisData.add(basis);
    await db.workspace.update(workspace.id, { diubahPada: waktu });
  });
}
