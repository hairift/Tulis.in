import { describe, expect, it } from "vitest";
import { lulusKontrasTeks, rasioKontras } from "@/lib/warna";

describe("kontras warna", () => {
  it("teks gelap di atas putih lulus WCAG AA", () => {
    expect(rasioKontras("#FFFFFF", "#202124")).toBeGreaterThan(4.5);
    expect(lulusKontrasTeks("#FFFFFF", "#202124")).toBe(true);
  });

  it("teks sekunder default tetap terbaca di latar putih", () => {
    expect(lulusKontrasTeks("#FFFFFF", "#5F6368")).toBe(true);
  });
});
