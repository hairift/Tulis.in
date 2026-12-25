import { expect, test } from "@playwright/test";
import path from "node:path";

const folder = path.join(process.cwd(), "docs", "screenshots");

test.describe("tangkap layar dokumentasi", () => {
  test.skip(
    !process.env.CAPTURE_SCREENSHOTS,
    "Aktifkan dengan CAPTURE_SCREENSHOTS=1",
  );

  test("menyimpan pratinjau UI utama", async ({ page }) => {
    test.setTimeout(120000);

    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Beranda" })).toBeVisible({
      timeout: 20000,
    });
    await page.screenshot({ path: path.join(folder, "01-workspace-terang.png"), fullPage: true });

    await page.getByLabel("Ganti mode terang atau gelap").click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(folder, "02-workspace-gelap.png"), fullPage: true });

    await page.getByRole("button", { name: "Catatan saya" }).first().click();
    await expect(page.getByPlaceholder("Tanpa judul")).toBeVisible();
    await page.screenshot({ path: path.join(folder, "03-halaman-editor.png"), fullPage: true });

    await page.goto("/?tampilan=pengaturan");
    await expect(page.getByRole("heading", { name: "Pengaturan" })).toBeVisible();
    await page.screenshot({ path: path.join(folder, "04-pengaturan-preset.png"), fullPage: true });

    await page.goto("/");
    const opsi = page.getByLabel("Opsi halaman").first();
    await opsi.click();
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(folder, "05-menu-bilah-sisi.png"), fullPage: true });
  });
});