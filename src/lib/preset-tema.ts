import type { PreferensiPengguna } from "@/types/domain";

export type IdPresetTema = "bawaan" | "kertas" | "arsip" | "arus" | "rona";

export interface DefinisiPresetTema {
  id: IdPresetTema;
  gradasi: string;
  ubah: (saatIni: PreferensiPengguna) => PreferensiPengguna;
}

export const DAFTAR_PRESET_TEMA: DefinisiPresetTema[] = [
  {
    id: "bawaan",
    gradasi: "linear-gradient(135deg, #e8f0fe 0%, #ffffff 55%, #f8f9fa 100%)",
    ubah: (saatIni) => ({
      ...saatIni,
      warnaBenih: "#1A73E8",
      warnaLatar: null,
      warnaBilahSisi: null,
      warnaEditor: null,
      warnaTeks: null,
    }),
  },
  {
    id: "kertas",
    gradasi: "linear-gradient(135deg, #fffefb 0%, #f7f4ee 100%)",
    ubah: (saatIni) => ({
      ...saatIni,
      warnaBenih: "#996631",
      warnaLatar: "#FFFEFB",
      warnaBilahSisi: "#F7F4EE",
      warnaEditor: "#FFFEFB",
      warnaTeks: "#202124",
    }),
  },
  {
    id: "arsip",
    gradasi: "linear-gradient(135deg, #f1f3f4 0%, #ffffff 100%)",
    ubah: (saatIni) => ({
      ...saatIni,
      warnaBenih: "#3C4043",
      warnaLatar: "#FFFFFF",
      warnaBilahSisi: "#F1F3F4",
      warnaEditor: "#FFFFFF",
      warnaTeks: "#202124",
    }),
  },
  {
    id: "arus",
    gradasi:
      "linear-gradient(180deg, #b2f5ea 0%, #5eead4 35%, #99f6e4 55%, #ccfbf1 75%, #f0fdfa 100%)",
    ubah: (saatIni) => ({
      ...saatIni,
      warnaBenih: "#0D9488",
      warnaLatar: "#F0FDFA",
      warnaBilahSisi: "#CCFBF1",
      warnaEditor: "#FFFFFF",
      warnaTeks: "#134E4A",
    }),
  },
  {
    id: "rona",
    gradasi: "linear-gradient(180deg, #fbcfe8 0%, #f9a8d4 40%, #c4b5fd 70%, #fef3c7 100%)",
    ubah: (saatIni) => ({
      ...saatIni,
      warnaBenih: "#7C3AED",
      warnaLatar: "#FFF7ED",
      warnaBilahSisi: "#FDF2F8",
      warnaEditor: "#FFFFFF",
      warnaTeks: "#4C1D95",
    }),
  },
];