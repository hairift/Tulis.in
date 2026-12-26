import { buatPeranWarna, terapkanPeranKeDokumen } from "@/lib/skema-warna";
import type { PreferensiPengguna } from "@/types/domain";

export function apakahGelap(preferensi: PreferensiPengguna): boolean {
  if (preferensi.modeTema === "gelap") {
    return true;
  }
  if (preferensi.modeTema === "terang") {
    return false;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function terapkanPreferensiKeDokumen(preferensi: PreferensiPengguna): void {
  const gelap = apakahGelap(preferensi);
  const peran = buatPeranWarna(preferensi, gelap);
  terapkanPeranKeDokumen(peran);

  const akar = document.documentElement;
  akar.dataset.kepadatan = preferensi.kepadatan;
  akar.dataset.tema = gelap ? "gelap" : "terang";
  akar.dataset.kurangiGerak = preferensi.kurangiGerak ? "true" : "false";
  akar.style.colorScheme = gelap ? "dark" : "light";
  akar.style.setProperty(
    "--font-antarmuka",
    preferensi.fontAntarmuka === "roboto-flex"
      ? '"Roboto Flex", Roboto, sans-serif'
      : "Roboto, sans-serif",
  );
  akar.style.setProperty(
    "--font-editor",
    preferensi.fontEditor === "roboto-flex"
      ? '"Roboto Flex", Roboto, sans-serif'
      : "Roboto, sans-serif",
  );
  akar.style.setProperty("--ukuran-font", `${preferensi.ukuranFont}px`);
  akar.style.setProperty("--tinggi-baris", String(preferensi.tinggiBaris));
  akar.style.setProperty("--jarak-huruf", `${preferensi.jarakHuruf}em`);
  akar.style.setProperty("--lebar-editor", `${preferensi.lebarEditor}px`);
  akar.style.setProperty("--radius", `${preferensi.radius}px`);
  akar.style.setProperty("--lebar-bilah-sisi", `${preferensi.lebarBilahSisi}px`);
  akar.lang = preferensi.lokal;
  akar.dir = preferensi.lokal === "ar" ? "rtl" : "ltr";
}
