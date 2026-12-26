import { describe, expect, it } from "vitest";
import { lulusKontrasTeks, rasioKontras } from "@/lib/warna";
import { buatPeranWarna } from "@/lib/skema-warna";
import { DAFTAR_PRESET_TEMA } from "@/lib/preset-tema";
import { PREFERENSI_DEFAULT } from "@/types/domain";

describe("kontras warna", () => {
  it("teks gelap di atas putih lulus WCAG AA", () => {
    expect(rasioKontras("#FFFFFF", "#202124")).toBeGreaterThan(4.5);
    expect(lulusKontrasTeks("#FFFFFF", "#202124")).toBe(true);
  });

  it("teks sekunder default tetap terbaca di latar putih", () => {
    expect(lulusKontrasTeks("#FFFFFF", "#5F6368")).toBe(true);
  });
});

describe.each([true, false])("kontras untuk mode gelap = %s", (gelap) => {
  it.each(DAFTAR_PRESET_TEMA)("menjaga kontras preset $id", (preset) => {
    const warna = buatPeranWarna(preset.ubah(PREFERENSI_DEFAULT), gelap);
    for (const latar of [
      warna.surface,
      warna.surfaceContainerLow,
      warna.surfaceContainerLowest,
      warna.surfaceContainer,
    ]) {
      for (const teks of [
        warna.onSurface,
        warna.onSurfaceVariant,
        warna.primary,
      ]) {
        expect(rasioKontras(latar, teks)).toBeGreaterThanOrEqual(4.5);
      }
    }
    expect(lulusKontrasTeks(warna.primary, warna.onPrimary)).toBe(true);
    expect(
      lulusKontrasTeks(warna.primaryContainer, warna.onPrimaryContainer),
    ).toBe(true);
  });

  it("menangani kode tidak sah dan warna teks yang sama dengan latar", () => {
    const warna = buatPeranWarna(
      {
        ...PREFERENSI_DEFAULT,
        warnaBenih: "#1",
        warnaTeks: "#EEEEEE",
        warnaLatar: "#EEEEEE",
      },
      gelap,
    );
    expect(lulusKontrasTeks(warna.surface, warna.onSurface)).toBe(true);
  });
});
