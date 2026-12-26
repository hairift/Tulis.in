import { expect, test } from "@playwright/test";
import { createHash } from "node:crypto";
import { readFile, writeFile, unlink } from "node:fs/promises";
import path from "node:path";

const folder = path.join(process.cwd(), "docs", "screenshots");

test("galeri dokumentasi", async ({ page }, info) => {
  test.skip(
    !process.env.CAPTURE_SCREENSHOTS || info.project.name !== "chromium",
    "Gunakan CAPTURE_SCREENSHOTS=1 pada Chromium",
  );
  test.setTimeout(120000);
  await page.setViewportSize({ width: 1360, height: 880 });
  const galeri = new Map<string, Buffer>();
  const foto = async (nama: string) => {
    await page.mouse.move(0, 0);
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    galeri.set(nama, await page.screenshot({ animations: "disabled" }));
  };
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Beranda" })).toBeVisible();
  await foto("01-workspace-terang");
  const tema = page.getByLabel("Ganti mode terang atau gelap");
  await tema.click();
  await expect(page.locator("html")).toHaveAttribute("data-tema", "gelap");
  await foto("02-workspace-gelap");
  await tema.click();
  const daftar = page.locator(".daftar-halaman-beranda");
  await daftar.getByText("Catatan saya").click();
  await expect(page.locator(".bn-editor")).toContainText("Catatan kerja");
  await foto("03-halaman-editor");
  await page.goto("/?tampilan=pengaturan");
  await expect(page.getByRole("heading", { name: "Pengaturan" })).toBeVisible();
  await foto("04-pengaturan-preset");
  await page.goto("/");
  await daftar.getByText("Daftar tugas").click();
  await page.getByRole("button", { name: "Buka basis data" }).click();
  await expect(page.getByRole("heading", { name: "Berjalan" })).toBeVisible();
  await foto("06-papan");
  await page.goto("/");
  await page.getByLabel("Opsi halaman").first().click();
  await expect(page.locator(".menu-mengambang")).toBeVisible();
  await foto("05-menu-bilah-sisi");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toBeHidden();
  await page.setViewportSize({ width: 390, height: 844 });
  await foto("07-ponsel");

  // Terbitkan hanya setelah seluruh layar berhasil ditangkap.
  const berkas = path.resolve("README.md");
  const awal = await readFile(berkas, "utf8");
  let dokumen = awal;
  const lama = new Set<string>();
  for (const [nama, gambar] of galeri) {
    const versi = createHash("sha256")
      .update(gambar)
      .digest("hex")
      .slice(0, 12);
    const baru = `${nama}-${versi}.png`;
    const pola = new RegExp(`^${nama}(?:-[a-f0-9]{12})?[.]png$`);
    const rujukan = awal.matchAll(/\.\/docs\/screenshots\/([a-z0-9-]+\.png)/g);
    const sebelumnya = Array.from(rujukan, (hasil) => hasil[1]).find(
      (item) => item && pola.test(item),
    );
    if (!sebelumnya) throw new Error(`Tautan galeri tidak ditemukan: ${nama}`);
    if (sebelumnya !== baru) lama.add(sebelumnya);
    dokumen = dokumen.replaceAll(
      `./docs/screenshots/${sebelumnya}`,
      `./docs/screenshots/${baru}`,
    );
    await writeFile(path.join(folder, baru), gambar);
  }
  await writeFile(berkas, dokumen);
  for (const nama of lama) await unlink(path.join(folder, nama));
});
