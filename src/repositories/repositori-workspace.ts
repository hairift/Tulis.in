import { dapatkanBasisData } from "@/repositories/basis-data";
import { buatId, sekarangIso } from "@/lib/id";
import { KONTEN_KOSONG } from "@/lib/teks-blok";
import type { Halaman, Workspace } from "@/types/domain";

let janjiWorkspaceAwal: Promise<Workspace> | null = null;

export async function pastikanWorkspaceAwal(): Promise<Workspace> {
  if (!janjiWorkspaceAwal) {
    janjiWorkspaceAwal = buatWorkspaceAwalJikaPerlu().finally(() => {
      janjiWorkspaceAwal = null;
    });
  }
  return janjiWorkspaceAwal;
}

async function buatWorkspaceAwalJikaPerlu(): Promise<Workspace> {
  const db = dapatkanBasisData();
  const waktu = sekarangIso();
  const workspace: Workspace = {
    id: buatId(),
    nama: "Workspace pribadi",
    dibuatPada: waktu,
    diubahPada: waktu,
  };

  const halamanAwal: Halaman = {
    id: buatId(),
    idWorkspace: workspace.id,
    idInduk: null,
    judul: "Catatan saya",
    ikon: "edit_note",
    sampul: "",
    urutan: 0,
    favorit: true,
    dipin: false,
    diSampah: false,
    dihapusPada: null,
    kontenJson: KONTEN_KOSONG,
    dibuatPada: waktu,
    diubahPada: waktu,
    terakhirDibukaPada: waktu,
    terkunci: false,
  };

  return db.transaction("rw", db.workspace, db.halaman, async () => {
    const yangAda = await db.workspace.orderBy("diubahPada").first();
    if (yangAda) {
      return yangAda;
    }
    await db.workspace.add(workspace);
    await db.halaman.add(halamanAwal);
    return workspace;
  });
}

export async function daftarWorkspace(): Promise<Workspace[]> {
  return dapatkanBasisData().workspace.orderBy("nama").toArray();
}

export async function buatWorkspace(nama: string): Promise<Workspace> {
  const waktu = sekarangIso();
  const workspace: Workspace = {
    id: buatId(),
    nama: nama.trim() || "Workspace baru",
    dibuatPada: waktu,
    diubahPada: waktu,
  };
  await dapatkanBasisData().workspace.add(workspace);
  return workspace;
}

export async function gantiNamaWorkspace(
  id: string,
  nama: string,
): Promise<void> {
  await dapatkanBasisData().workspace.update(id, {
    nama: nama.trim() || "Workspace",
    diubahPada: sekarangIso(),
  });
}
