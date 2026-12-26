import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

test("galeri hanya memuat PNG yang dirujuk README dan sesuai versi isinya", () => {
  const folder = "docs/screenshots";
  const isi = readFileSync("README.md", "utf8");
  const rujukan = Array.from(
    isi.matchAll(/\.\/docs\/screenshots\/([a-z0-9-]+\.png)/g),
    (hasil) => hasil[1],
  );
  const daftar = readdirSync(folder).filter((nama) => nama.endsWith(".png"));
  expect(daftar.length).toBeGreaterThan(0);
  expect(daftar.sort()).toEqual(rujukan.sort());
  for (const nama of daftar) {
    const gambar = readFileSync(folder + "/" + nama);
    const versi = createHash("sha256")
      .update(gambar)
      .digest("hex")
      .slice(0, 12);
    expect(nama.endsWith("-" + versi + ".png")).toBe(true);
  }
});
