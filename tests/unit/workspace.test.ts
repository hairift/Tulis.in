import { expect, test } from "vitest";
import { ekstrakTeksDariKonten } from "@/lib/teks-blok";
import { muatAwalAplikasi } from "@/features/workspace/muat-awal";
import { dapatkanBasisData } from "@/repositories/basis-data";

test("isi tabel dan anak dari blok berisi teks ikut terindeks", () => {
  expect(
    ekstrakTeksDariKonten(
      JSON.stringify([
        {
          content: [{ text: "Judul" }],
          children: [{ content: [{ text: "Anak" }] }],
        },
        { content: { rows: [{ cells: [[{ text: "Sel" }]] }] } },
        { content: [{ text: "Penutup" }] },
      ]),
    ),
  ).toBe("Judul Anak Sel Penutup");
});

test("pemuatan ulang tidak mengganti satu-satunya catatan dengan sampel", async () => {
  const awal = await muatAwalAplikasi();
  const catatan = awal.halaman.find((item) => item.judul === "Catatan saya");
  if (!catatan) throw new Error("Sampel belum tersedia");
  const db = dapatkanBasisData();
  await db.halaman.clear();
  const pribadi = {
    ...catatan,
    kontenJson: JSON.stringify([{ content: [{ text: "Catatan pribadi" }] }]),
  };
  await db.halaman.add(pribadi);
  expect((await muatAwalAplikasi()).halaman).toEqual([pribadi]);
});
