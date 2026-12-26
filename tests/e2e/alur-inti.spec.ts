import { expect, test, type Page } from "@playwright/test";

async function bukaMenuJikaMobile(page: Page) {
  await expect(page.getByRole("heading", { name: "Beranda" })).toBeVisible();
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
            req.onsuccess = () =>
              resolve(req.result as Array<{ kontenJson: string }>);
            req.onerror = () => reject(req.error);
          },
        );
        db.close();
        return halaman.some((item) =>
          item.kontenJson.includes("Isi catatan uji"),
        );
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
  await page
    .locator(".bilah-sisi")
    .getByRole("button", { name: "Cari" })
    .click();
  await expect(page.getByRole("heading", { name: "Pencarian" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Pencarian" })).toBeVisible({
    timeout: 20000,
  });
});

test("muat ulang dengan halaman tidak valid kembali ke beranda", async ({
  page,
}) => {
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
  await expect(page.getByPlaceholder("Tanpa judul")).toBeDisabled({
    timeout: 20000,
  });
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

test("menyimpan judul sebelum duplikasi dan membuka hasil palet dengan Enter", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Buat halaman", exact: true }).click();
  const judul = page.getByPlaceholder("Tanpa judul");
  await judul.fill("Naskah orisinal");
  await page.locator(".bilah-aksi-halaman button").nth(1).click();
  await expect(judul).toHaveValue("Naskah orisinal (salinan)");
  await judul.fill("Salinan revisi");
  await page.keyboard.press("Control+k");
  const cari = page.getByRole("dialog").getByRole("textbox");
  await cari.fill("orisinal");
  await cari.press("Enter");
  await expect(judul).toHaveValue("Naskah orisinal");
  await page.reload();
  await expect(judul).toHaveValue("Naskah orisinal");
});

test("impor Markdown memperbarui editor langsung dan versi sebelumnya dapat dipulihkan", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Buat halaman", exact: true }).click();
  await page.locator(".bn-editor").click();
  await page.keyboard.type("Draf pertama");
  await page.locator('.bilah-aksi-halaman input[type="file"]').setInputFiles({
    name: "uji.md",
    mimeType: "text/markdown",
    buffer: Buffer.from("# Revisi kedua"),
  });
  await expect(page.locator(".bn-editor")).toContainText("Revisi kedua");
  const versi = page.locator("details").last();
  await versi.locator("summary").click();
  await expect(versi.locator("li")).toHaveCount(2);
  await versi.getByRole("button").last().click();
  await expect(page.locator(".bn-editor")).toContainText("Draf pertama");
});

test("menyaring favorit dan mengurutkan halaman", async ({ page }) => {
  await page.goto("/");
  await page.locator(".filter-halaman button").last().click();
  const daftar = page.locator(".daftar-halaman-beranda li");
  await expect(daftar).toHaveCount(2);
  await page.locator(".urut-halaman select").selectOption("abjad");
  await expect(daftar.first()).toContainText("Catatan kuliah");
  await expect(daftar.last()).toContainText("Catatan saya");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("tugas baru terlihat di papan dan dapat berpindah kolom", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .locator(".daftar-halaman-beranda")
    .getByText("Daftar tugas")
    .click();
  await page.getByRole("button", { name: "Buka basis data" }).click();
  await page.getByRole("button", { name: "Tambah baris" }).click();
  const kolom = page
    .locator("section")
    .filter({ has: page.locator(":scope > h3") });
  const baru = kolom.first().getByLabel("Nama").last();
  await baru.fill("Baca ulang");
  await kolom.first().getByLabel("Status").last().selectOption("Selesai");
  await expect(kolom.last().getByLabel("Nama").last()).toHaveValue(
    "Baca ulang",
  );
  await page.reload();
  await expect(kolom.last().getByLabel("Nama").last()).toHaveValue(
    "Baca ulang",
  );
});

test("beranda yang sudah dimuat tersedia saat luring", async ({
  page,
  context,
}) => {
  await page.goto("/");
  const beranda = page.getByRole("heading", { name: "Beranda" });
  await expect(beranda).toBeVisible();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect(beranda).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(beranda).toBeVisible();
  await expect(page.locator(".daftar-halaman-beranda")).toContainText(
    "Catatan saya",
  );
});

test("menu halaman berada di atas ikon dan dapat ditutup dengan Escape", async ({
  page,
}) => {
  await page.goto("/");
  await bukaMenuJikaMobile(page);
  await page.getByLabel("Opsi halaman").first().click();
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  const tertutup = await menu.evaluate((panel) => {
    const batas = panel.getBoundingClientRect();
    for (let x = batas.left + 12; x < batas.right - 12; x += 12) {
      for (let y = batas.top + 12; y < batas.bottom - 12; y += 12) {
        if (!panel.contains(document.elementFromPoint(x, y))) return true;
      }
    }
    return false;
  });
  expect(tertutup).toBe(false);
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
});
