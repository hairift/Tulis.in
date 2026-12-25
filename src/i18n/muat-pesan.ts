import type { KodeLokal } from "@/i18n/lokal";

export async function muatPesan(lokal: KodeLokal) {
  switch (lokal) {
    case "en":
      return (await import("../../messages/en.json")).default;
    case "es":
      return (await import("../../messages/es.json")).default;
    case "fr":
      return (await import("../../messages/fr.json")).default;
    case "de":
      return (await import("../../messages/de.json")).default;
    case "pt-BR":
      return (await import("../../messages/pt-BR.json")).default;
    case "zh-CN":
      return (await import("../../messages/zh-CN.json")).default;
    case "ja":
      return (await import("../../messages/ja.json")).default;
    case "ko":
      return (await import("../../messages/ko.json")).default;
    case "ar":
      return (await import("../../messages/ar.json")).default;
    case "hi":
      return (await import("../../messages/hi.json")).default;
    case "ru":
      return (await import("../../messages/ru.json")).default;
    default:
      return (await import("../../messages/id.json")).default;
  }
}
