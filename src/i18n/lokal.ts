export const DAFTAR_LOKAL = [
  "id",
  "en",
  "es",
  "fr",
  "de",
  "pt-BR",
  "zh-CN",
  "ja",
  "ko",
  "ar",
  "hi",
  "ru",
] as const;

export type KodeLokal = (typeof DAFTAR_LOKAL)[number];

export const LOCAL_DEFAULT: KodeLokal = "id";

export const LOKAL_RTL: ReadonlySet<KodeLokal> = new Set(["ar"]);

export function adalahLokal(nilai: string): nilai is KodeLokal {
  return (DAFTAR_LOKAL as readonly string[]).includes(nilai);
}

export function arahTeks(lokal: KodeLokal): "rtl" | "ltr" {
  return LOKAL_RTL.has(lokal) ? "rtl" : "ltr";
}
