import { describe, expect, it } from "vitest";
import { evaluasiRumus } from "@/lib/rumus";

describe("evaluasi rumus", () => {
  it("menghitung operasi dasar dan properti", () => {
    const hasil = evaluasiRumus('prop("Jam") * 60', (nama) =>
      nama === "Jam" ? 2 : null,
    );
    expect(hasil).toBe(120);
  });

  it("menolak rumus yang tidak valid", () => {
    expect(() => evaluasiRumus("2 +", () => null)).toThrow();
  });
});
