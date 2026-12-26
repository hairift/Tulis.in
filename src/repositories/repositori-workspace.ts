import { dapatkanBasisData } from "@/repositories/basis-data";
import { buatId, sekarangIso } from "@/lib/id";
import { muatDataSampel } from "./repositori-sampel";
import type { Workspace } from "@/types/domain";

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

  return db.transaction(
    "rw",
    db.workspace,
    db.halaman,
    db.basisData,
    db.cuplikan,
    async () => {
      const yangAda = await db.workspace.orderBy("diubahPada").first();
      if (yangAda) {
        return yangAda;
      }
      await db.workspace.add(workspace);
      await muatDataSampel(workspace);
      return workspace;
    },
  );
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
