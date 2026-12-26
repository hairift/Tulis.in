import {
  Hct,
  MaterialDynamicColors,
  SchemeTonalSpot,
  argbFromHex,
  hexFromArgb,
} from "@material/material-color-utilities";
import { lulusKontrasTeks, normalkanHex } from "@/lib/warna";
import type { PreferensiPengguna } from "@/types/domain";

export interface PeranWarna {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  onTertiary: string;
  error: string;
  onError: string;
  errorContainer: string;
  onErrorContainer: string;
  surface: string;
  onSurface: string;
  onSurfaceVariant: string;
  surfaceContainerLowest: string;
  surfaceContainerLow: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;
  outline: string;
  outlineVariant: string;
  inverseSurface: string;
  inverseOnSurface: string;
  inversePrimary: string;
}

const WARNA_DASAR = new MaterialDynamicColors();

function peranDariSkema(skema: SchemeTonalSpot): PeranWarna {
  const ambil = (warna: { getArgb: (skema: SchemeTonalSpot) => number }) =>
    hexFromArgb(warna.getArgb(skema));

  return {
    primary: ambil(WARNA_DASAR.primary()),
    onPrimary: ambil(WARNA_DASAR.onPrimary()),
    primaryContainer: ambil(WARNA_DASAR.primaryContainer()),
    onPrimaryContainer: ambil(WARNA_DASAR.onPrimaryContainer()),
    secondary: ambil(WARNA_DASAR.secondary()),
    onSecondary: ambil(WARNA_DASAR.onSecondary()),
    secondaryContainer: ambil(WARNA_DASAR.secondaryContainer()),
    onSecondaryContainer: ambil(WARNA_DASAR.onSecondaryContainer()),
    tertiary: ambil(WARNA_DASAR.tertiary()),
    onTertiary: ambil(WARNA_DASAR.onTertiary()),
    error: ambil(WARNA_DASAR.error()),
    onError: ambil(WARNA_DASAR.onError()),
    errorContainer: ambil(WARNA_DASAR.errorContainer()),
    onErrorContainer: ambil(WARNA_DASAR.onErrorContainer()),
    surface: ambil(WARNA_DASAR.surface()),
    onSurface: ambil(WARNA_DASAR.onSurface()),
    onSurfaceVariant: ambil(WARNA_DASAR.onSurfaceVariant()),
    surfaceContainerLowest: ambil(WARNA_DASAR.surfaceContainerLowest()),
    surfaceContainerLow: ambil(WARNA_DASAR.surfaceContainerLow()),
    surfaceContainer: ambil(WARNA_DASAR.surfaceContainer()),
    surfaceContainerHigh: ambil(WARNA_DASAR.surfaceContainerHigh()),
    surfaceContainerHighest: ambil(WARNA_DASAR.surfaceContainerHighest()),
    outline: ambil(WARNA_DASAR.outline()),
    outlineVariant: ambil(WARNA_DASAR.outlineVariant()),
    inverseSurface: ambil(WARNA_DASAR.inverseSurface()),
    inverseOnSurface: ambil(WARNA_DASAR.inverseOnSurface()),
    inversePrimary: ambil(WARNA_DASAR.inversePrimary()),
  };
}

function terapkanBaseline(
  peran: PeranWarna,
  gelap: boolean,
  preferensi: PreferensiPengguna,
): PeranWarna {
  const memakaiBenihDefault = preferensi.warnaBenih.toUpperCase() === "#1A73E8";
  const hasil = { ...peran };

  if (memakaiBenihDefault && !gelap) {
    Object.assign(hasil, {
      surface: "#FFFFFF",
      surfaceContainerLowest: "#FFFFFF",
      surfaceContainerLow: "#F6F8FB",
      surfaceContainer: "#EEF2F8",
      primary: "#205BD8",
      primaryContainer: "#E3EDFF",
      onPrimaryContainer: "#153F9B",
      onSurface: "#192336",
      onSurfaceVariant: "#526075",
      outline: "#E0E6EF",
      outlineVariant: "#E8EDF4",
      error: "#B3261E",
    });
  }

  if (memakaiBenihDefault && gelap) {
    Object.assign(hasil, {
      surface: "#15181E",
      surfaceContainerLowest: "#15181E",
      surfaceContainerLow: "#1B1F27",
      surfaceContainer: "#242A35",
      primary: "#90B8FF",
      onPrimary: "#0B275F",
      primaryContainer: "#23385D",
      onPrimaryContainer: "#C5DCFF",
      onSurface: "#EFF3FA",
      onSurfaceVariant: "#ABB7CB",
      outline: "#363F50",
      outlineVariant: "#2D3441",
    });
  }

  // Pertahankan rona saat mode berubah tanpa menimpa warna asli yang disimpan.
  function permukaan(warna: string | null, dasar: string): string {
    const hex = normalkanHex(warna ?? "");
    if (!hex) return dasar;
    const hct = Hct.fromInt(argbFromHex(hex));
    if (gelap ? hct.tone <= 22 : hct.tone >= 90) return hex;
    const nada = Hct.fromInt(argbFromHex(dasar)).tone;
    return hexFromArgb(
      Hct.from(hct.hue, Math.min(hct.chroma, 20), nada).toInt(),
    );
  }
  hasil.surface = permukaan(preferensi.warnaLatar, hasil.surface);
  hasil.surfaceContainerLow = permukaan(
    preferensi.warnaBilahSisi,
    hasil.surfaceContainerLow,
  );
  hasil.surfaceContainerLowest = permukaan(
    preferensi.warnaEditor,
    hasil.surfaceContainerLowest,
  );

  const latar = [
    hasil.surface,
    hasil.surfaceContainerLow,
    hasil.surfaceContainerLowest,
    hasil.surfaceContainer,
  ];
  const terbaca = (teks: string) =>
    latar.every((warna) => lulusKontrasTeks(warna, teks));
  const teks = normalkanHex(preferensi.warnaTeks ?? "");
  if (teks && terbaca(teks)) hasil.onSurface = teks;
  if (!terbaca(hasil.onSurfaceVariant))
    hasil.onSurfaceVariant = hasil.onSurface;
  if (!terbaca(hasil.primary)) {
    const aksen = Hct.fromInt(argbFromHex(hasil.primary));
    hasil.primary = hexFromArgb(
      Hct.from(aksen.hue, aksen.chroma, gelap ? 85 : 34).toInt(),
    );
  }
  return hasil;
}

export function buatPeranWarna(
  preferensi: PreferensiPengguna,
  gelap: boolean,
): PeranWarna {
  const benih = normalkanHex(preferensi.warnaBenih ?? "") ?? "#1A73E8";
  const sumber = Hct.fromInt(argbFromHex(benih));
  const skema = new SchemeTonalSpot(sumber, gelap, 0);
  return terapkanBaseline(peranDariSkema(skema), gelap, {
    ...preferensi,
    warnaBenih: benih,
  });
}

export function terapkanPeranKeDokumen(peran: PeranWarna): void {
  const akar = document.documentElement;
  const pasangan: Array<[string, string]> = [
    ["--warna-primer", peran.primary],
    ["--warna-di-atas-primer", peran.onPrimary],
    ["--warna-kontainer-primer", peran.primaryContainer],
    ["--warna-di-atas-kontainer-primer", peran.onPrimaryContainer],
    ["--warna-sekunder", peran.secondary],
    ["--warna-kontainer-sekunder", peran.secondaryContainer],
    ["--warna-latar", peran.surface],
    ["--warna-teks", peran.onSurface],
    ["--warna-teks-sekunder", peran.onSurfaceVariant],
    ["--warna-bilah-sisi", peran.surfaceContainerLow],
    ["--warna-permukaan", peran.surfaceContainer],
    ["--warna-editor", peran.surfaceContainerLowest],
    ["--warna-garis", peran.outline],
    ["--warna-garis-varian", peran.outlineVariant],
    ["--warna-kesalahan", peran.error],
    ["--warna-di-atas-kesalahan", peran.onError],
    ["--warna-kontainer-kesalahan", peran.errorContainer],
    ["--warna-invers", peran.inverseSurface],
    ["--warna-di-atas-invers", peran.inverseOnSurface],
  ];

  for (const [nama, nilai] of pasangan) {
    akar.style.setProperty(nama, nilai);
  }
}
