import { expect, test } from "@playwright/test";

test("player taps, upgrades, and keeps progress after reload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "开始静心" }).click();

  await page.getByTestId("woodfish-hitbox").click();
  await expect(page.getByTestId("phrase")).toBeVisible();
  await expect(page.getByTestId("scrap-count")).toContainText("1");

  await page.evaluate(() => {
    const raw = localStorage.getItem("muyu-muyu:v1");
    if (!raw) throw new Error("save missing");
    const save = JSON.parse(raw);
    save.scraps = 300;
    localStorage.setItem("muyu-muyu:v1", JSON.stringify(save));
  });

  await page.reload();
  await page.getByRole("button", { name: "商店" }).click();
  await page.getByRole("tab", { name: "木槌" }).click();
  await page.getByRole("button", { name: "升级木槌" }).click();
  await expect(page.getByTestId("mallet-level")).toContainText("Lv.1");

  await page.reload();
  await page.getByRole("button", { name: "商店" }).click();
  await page.getByRole("tab", { name: "木槌" }).click();
  await expect(page.getByTestId("mallet-level")).toContainText("Lv.1");
});

test("all four views fit the mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/");
  await page.getByRole("button", { name: "开始静心" }).click();

  for (const label of ["敲击", "商店", "仓库", "图鉴"]) {
    await page.getByRole("button", { name: label }).click();
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(360);
    await expect(page.getByRole("navigation")).toBeVisible();
  }
});

test("development build can adjust debug values", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "开始静心" }).click();
  await page.getByRole("button", { name: "打开开发调试面板" }).click();
  await page.getByLabel("碎屑").fill("123");
  await page.getByRole("button", { name: "应用" }).click();
  await expect(page.getByTestId("scrap-count")).toContainText("123");
});
