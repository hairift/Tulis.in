import { expect, test, type Page } from "@playwright/test";

async function bukaMenuJikaMobile(page: Page) {
  const tombolMenu = page.getByRole("button", { name: "Buka menu" });
  if (await tombolMenu.isVisible()) {
    await tombolMenu.click();
  }
}

test("membuka aplikasi, membuat halaman, menulis, dan tetap ada setelah muat ulang", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Beranda" })).toBeVisible({
    timeout: 20000,
  });

  await bukaMenuJikaMobile(page);
  await page.getByRole("button", { name: "Tambah halaman" }).click();
  await expect(page.getByPlaceholder("Tanpa judul")).toBeVisible();
  await page.getByPlaceholder("Tanpa judul").fill("Catatan uji");
  await page.locator(".bn-editor").click();
  await page.keyboard.type("Isi catatan uji");
  await expect(page.getByText("Isi catatan uji")).toBeVisible();
  await expect
    .poll(async () =>
      page.evaluate(async () => {
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
          const req = indexedDB.open("tulis-in");
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        });
        const halaman = await new Promise<Array<{ kontenJson: string }>>(
          (resolve, reject) => {
            const tx = db.transaction("halaman", "readonly");
            const req = tx.objectStore("halaman").getAll();
            req.onsuccess = () => resolve(req.result as Array<{ kontenJson: string }>);
            req.onerror = () => reject(req.error);
          },
        );
        db.close();
        return halaman.some((item) => item.kontenJson.includes("Isi catatan uji"));
      }),
    )
    .toBe(true);
  await expect(page).toHaveURL(/halaman=/);

  await page.reload();
  const judul = page.getByPlaceholder("Tanpa judul");
  await expect(judul).toBeVisible({ timeout: 20000 });
  await expect(judul).toHaveValue("Catatan uji");
  await expect(page.getByText("Isi catatan uji")).toBeVisible();
});

test("muat ulang di layar cari tetap menampilkan konten", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Beranda" })).toBeVisible({
    timeout: 20000,
  });
  await bukaMenuJikaMobile(page);
  await page.locator(".bilah-sisi").getByRole("button", { name: "Cari" }).click();
  await expect(page.getByRole("heading", { name: "Pencarian" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Pencarian" })).toBeVisible({
    timeout: 20000,
  });
});

test("muat ulang dengan halaman tidak valid kembali ke beranda", async ({ page }) => {
  await page.goto("/?halaman=tidak-ada");
  await expect(page.getByRole("heading", { name: "Beranda" })).toBeVisible({
    timeout: 20000,
  });
});

test("mengunci halaman mencegah edit judul", async ({ page }) => {
  await page.goto("/");
  await bukaMenuJikaMobile(page);
  await page.getByRole("button", { name: "Tambah halaman" }).click();
  await page.getByPlaceholder("Tanpa judul").fill("Halaman kunci");
  await page.getByRole("button", { name: "Kunci halaman" }).click();
  await expect(page.getByText("Halaman terkunci")).toBeVisible();
  await expect(page.getByPlaceholder("Tanpa judul")).toBeDisabled();

  await page.reload();
  await expect(page.getByPlaceholder("Tanpa judul")).toBeDisabled({ timeout: 20000 });
  await page.getByRole("button", { name: "Buka kunci halaman" }).click();
  await expect(page.getByPlaceholder("Tanpa judul")).toBeEnabled();
});

test("mengubah tema dari pengaturan", async ({ page }) => {
  await page.goto("/?tampilan=pengaturan");
  await expect(page.getByRole("heading", { name: "Pengaturan" })).toBeVisible({
    timeout: 20000,
  });
  await page.getByLabel("Mode gelap").check();
  await page.getByRole("button", { name: "Terapkan" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-tema", "gelap");
});
