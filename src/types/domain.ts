import type { KodeLokal } from "@/i18n/lokal";

export type ModeTema = "terang" | "gelap" | "sistem";
export type Kepadatan = "nyaman" | "rapat";
export type JenisTampilanBasisData =
  | "tabel"
  | "papan"
  | "daftar"
  | "galeri"
  | "kalender";

export type JenisPropertiBasisData =
  | "teks"
  | "angka"
  | "pilih"
  | "multiPilih"
  | "status"
  | "tanggal"
  | "centang"
  | "url"
  | "surel"
  | "rumus";

export interface Workspace {
  id: string;
  nama: string;
  dibuatPada: string;
  diubahPada: string;
}

export interface Halaman {
  id: string;
  idWorkspace: string;
  idInduk: string | null;
  judul: string;
  ikon: string;
  sampul: string;
  urutan: number;
  favorit: boolean;
  dipin: boolean;
  diSampah: boolean;
  dihapusPada: string | null;
  kontenJson: string;
  dibuatPada: string;
  diubahPada: string;
  terakhirDibukaPada: string | null;
  terkunci: boolean;
}

export interface CuplikanHalaman {
  id: string;
  idHalaman: string;
  judul: string;
  kontenJson: string;
  disimpanPada: string;
}

export interface OpsiProperti {
  id: string;
  nama: string;
  warna: string;
}

export interface PropertiBasisData {
  id: string;
  nama: string;
  jenis: JenisPropertiBasisData;
  opsi: OpsiProperti[];
  rumus?: string;
}

export interface BarisBasisData {
  id: string;
  nilai: Record<string, string | number | boolean | string[] | null>;
  dibuatPada: string;
  diubahPada: string;
}

export interface BasisData {
  id: string;
  idHalaman: string;
  judul: string;
  properti: PropertiBasisData[];
  baris: BarisBasisData[];
  tampilanAktif: JenisTampilanBasisData;
  dibuatPada: string;
  diubahPada: string;
}

export interface PreferensiPengguna {
  id: "utama";
  modeTema: ModeTema;
  warnaBenih: string;
  warnaLatar: string | null;
  warnaBilahSisi: string | null;
  warnaEditor: string | null;
  warnaTeks: string | null;
  fontAntarmuka: "roboto" | "roboto-flex";
  fontEditor: "roboto" | "roboto-flex";
  ukuranFont: number;
  tinggiBaris: number;
  jarakHuruf: number;
  lebarEditor: number;
  kepadatan: Kepadatan;
  radius: number;
  lebarBilahSisi: number;
  bilahSisiCiut: boolean;
  kurangiGerak: boolean;
  modeFokus: boolean;
  lebarPenuh: boolean;
  lokal: KodeLokal;
  formatTanggal: "pendek" | "sedang" | "panjang";
  formatWaktu: "12" | "24";
  awalMinggu: 0 | 1;
}

export interface RekamanPencarian {
  id: string;
  kueri: string;
  dicariPada: string;
}

export const PREFERENSI_DEFAULT: PreferensiPengguna = {
  id: "utama",
  modeTema: "terang",
  warnaBenih: "#1A73E8",
  warnaLatar: null,
  warnaBilahSisi: null,
  warnaEditor: null,
  warnaTeks: null,
  fontAntarmuka: "roboto",
  fontEditor: "roboto",
  ukuranFont: 16,
  tinggiBaris: 1.6,
  jarakHuruf: 0,
  lebarEditor: 760,
  kepadatan: "nyaman",
  radius: 8,
  lebarBilahSisi: 280,
  bilahSisiCiut: false,
  kurangiGerak: false,
  modeFokus: false,
  lebarPenuh: false,
  lokal: "id",
  formatTanggal: "sedang",
  formatWaktu: "24",
  awalMinggu: 1,
};
