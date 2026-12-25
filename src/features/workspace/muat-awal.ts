import {
  daftarWorkspace,
  pastikanWorkspaceAwal,
} from "@/repositories/repositori-workspace";
import { daftarHalaman, dapatkanHalaman } from "@/repositories/repositori-halaman";
import { muatPreferensi } from "@/repositories/repositori-preferensi";
import {
  muatDataSampel,
  workspaceMasihKosong,
} from "@/repositories/repositori-sampel";

let janjiMuat: Promise<Awaited<ReturnType<typeof muatAwalSekali>>> | null = null;

async function muatAwalSekali() {
  const workspaceAwal = await pastikanWorkspaceAwal();
  if (await workspaceMasihKosong(workspaceAwal.id)) {
    await muatDataSampel(workspaceAwal);
  }
  const preferensi = await muatPreferensi();
  const semuaWorkspace = await daftarWorkspace();

  const params =
    typeof window === "undefined"
      ? null
      : new URLSearchParams(window.location.search);
  const idHalaman = params?.get("halaman");
  const halamanUrl = idHalaman ? await dapatkanHalaman(idHalaman) : undefined;
  const workspace =
    semuaWorkspace.find((item) => item.id === halamanUrl?.idWorkspace) ??
    workspaceAwal;
  const halaman = await daftarHalaman(workspace.id);

  return { workspace, semuaWorkspace, halaman, preferensi };
}

export function muatAwalAplikasi() {
  if (!janjiMuat) {
    janjiMuat = muatAwalSekali().finally(() => {
      janjiMuat = null;
    });
  }
  return janjiMuat;
}
