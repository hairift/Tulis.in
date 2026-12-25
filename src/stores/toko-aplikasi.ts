import { create } from "zustand";
import type { Halaman, PreferensiPengguna, Workspace } from "@/types/domain";
import { PREFERENSI_DEFAULT } from "@/types/domain";

export type TampilanUtama =
  | "beranda"
  | "halaman"
  | "pengaturan"
  | "sampah"
  | "cari"
  | "basis";

interface StatusAplikasi {
  siap: boolean;
  galatMuat: string | null;
  workspace: Workspace | null;
  daftarWorkspace: Workspace[];
  halaman: Halaman[];
  idHalamanAktif: string | null;
  tampilan: TampilanUtama;
  preferensi: PreferensiPengguna;
  paletTerbuka: boolean;
  bilahSisiTerbukaMobile: boolean;
  statusSimpan: "diam" | "menyimpan" | "tersimpan" | "gagal";
  sedangLuring: boolean;
  setSiap: (siap: boolean) => void;
  setGalatMuat: (pesan: string | null) => void;
  setWorkspace: (workspace: Workspace | null) => void;
  setDaftarWorkspace: (daftar: Workspace[]) => void;
  setHalaman: (halaman: Halaman[]) => void;
  setIdHalamanAktif: (id: string | null) => void;
  setTampilan: (tampilan: TampilanUtama) => void;
  setPreferensi: (preferensi: PreferensiPengguna) => void;
  setPaletTerbuka: (terbuka: boolean) => void;
  setBilahSisiTerbukaMobile: (terbuka: boolean) => void;
  setStatusSimpan: (status: StatusAplikasi["statusSimpan"]) => void;
  setSedangLuring: (luring: boolean) => void;
}

export const useTokoAplikasi = create<StatusAplikasi>((set) => ({
  siap: false,
  galatMuat: null,
  workspace: null,
  daftarWorkspace: [],
  halaman: [],
  idHalamanAktif: null,
  tampilan: "beranda",
  preferensi: PREFERENSI_DEFAULT,
  paletTerbuka: false,
  bilahSisiTerbukaMobile: false,
  statusSimpan: "diam",
  sedangLuring: false,
  setSiap: (siap) => set({ siap }),
  setGalatMuat: (galatMuat) => set({ galatMuat }),
  setWorkspace: (workspace) => set({ workspace }),
  setDaftarWorkspace: (daftarWorkspace) => set({ daftarWorkspace }),
  setHalaman: (halaman) => set({ halaman }),
  setIdHalamanAktif: (idHalamanAktif) => set({ idHalamanAktif }),
  setTampilan: (tampilan) => set({ tampilan }),
  setPreferensi: (preferensi) => set({ preferensi }),
  setPaletTerbuka: (paletTerbuka) => set({ paletTerbuka }),
  setBilahSisiTerbukaMobile: (bilahSisiTerbukaMobile) =>
    set({ bilahSisiTerbukaMobile }),
  setStatusSimpan: (statusSimpan) => set({ statusSimpan }),
  setSedangLuring: (sedangLuring) => set({ sedangLuring }),
}));
