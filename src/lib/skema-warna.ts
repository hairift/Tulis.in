import {
  Hct,
  MaterialDynamicColors,
  SchemeTonalSpot,
  argbFromHex,
  hexFromArgb,
} from "@material/material-color-utilities";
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
    hasil.surface = "#FFFFFF";
    hasil.surfaceContainerLowest = "#FFFFFF";
    hasil.surfaceContainerLow = "#F8F9FA";
    hasil.surfaceContainer = "#F1F3F4";
    hasil.primary = "#1A73E8";
    hasil.onSurface = "#202124";
    hasil.onSurfaceVariant = "#5F6368";
    hasil.outline = "#DADCE0";
    hasil.error = "#B3261E";
  }

  if (memakaiBenihDefault && gelap) {
    hasil.surface = "#121212";
    hasil.surfaceContainerLow = "#1E1E1E";
    hasil.surfaceContainer = "#292929";
    hasil.primary = "#A8C7FA";
    hasil.onSurface = "#E8EAED";
  }

  if (preferensi.warnaLatar) {
    hasil.surface = preferensi.warnaLatar;
  }
  if (preferensi.warnaBilahSisi) {
    hasil.surfaceContainerLow = preferensi.warnaBilahSisi;
  }
  if (preferensi.warnaEditor) {
    hasil.surfaceContainerLowest = preferensi.warnaEditor;
  }
  if (preferensi.warnaTeks) {
    hasil.onSurface = preferensi.warnaTeks;
  }

  return hasil;
}

export function buatPeranWarna(
  preferensi: PreferensiPengguna,
  gelap: boolean,
): PeranWarna {
  const sumber = Hct.fromInt(argbFromHex(preferensi.warnaBenih));
  const skema = new SchemeTonalSpot(sumber, gelap, 0);
  return terapkanBaseline(peranDariSkema(skema), gelap, preferensi);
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
