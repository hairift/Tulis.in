import { describe, expect, it } from "vitest";
import { DAFTAR_LOKAL } from "@/i18n/lokal";
import id from "../../messages/id.json";

function kumpulkanKunci(nilai: unknown, awalan = ""): string[] {
  if (typeof nilai !== "object" || nilai === null) {
    return [awalan];
  }
  return Object.entries(nilai).flatMap(([kunci, isi]) =>
    kumpulkanKunci(isi, awalan ? `${awalan}.${kunci}` : kunci),
  );
}

describe("kelengkapan terjemahan", () => {
  it("setiap lokal memiliki kunci yang sama dengan bahasa Indonesia", async () => {
    const kunciDasar = kumpulkanKunci(id).sort();
    for (const lokal of DAFTAR_LOKAL) {
      const pesan = (await import(`../../messages/${lokal}.json`)).default;
      expect(kumpulkanKunci(pesan).sort()).toEqual(kunciDasar);
    }
  });
});
