import { expect, test } from "@playwright/test";
import { contrast, DARK_BG } from "./helpers";

test.describe("tema Carbón", () => {
  test.describe("con el dispositivo en claro", () => {
    test.use({ colorScheme: "light" });

    test("la página es siempre Carbón, aunque el dispositivo esté en claro", async ({ page }) => {
      await page.goto("/");
      expect(await page.locator("html").getAttribute("data-theme")).toBeNull();
      expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(
        DARK_BG,
      );
      expect(
        await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme),
      ).toBe("dark");
      await expect(page.locator("[data-theme-toggle]")).toHaveCount(0);
      await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute("content", "dark");
      await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#0e1116");
    });
  });

  test("tarjetas con borde y sin sombra", async ({ page }) => {
    await page.goto("/");
    const shadow = await page
      .locator(".se-card")
      .first()
      .evaluate((el) => getComputedStyle(el).boxShadow);
    expect(shadow).toBe("none");
  });

  test("el texto con degradé pasa 4,5:1 sobre Carbón", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    const result = await page.evaluate(() => {
      const bg = getComputedStyle(document.body).backgroundColor;
      // Las paradas del degradé de texto, tomadas del CSS real.
      const probe = document.createElement("span");
      probe.className = "se-grad";
      document.body.append(probe);
      const image = getComputedStyle(probe).backgroundImage;
      probe.remove();
      return { bg, image };
    });
    const stops = result.image.match(/rgb\([^)]*\)/g) ?? [];
    expect(stops).toHaveLength(3);
    for (const stop of stops) expect(contrast(stop, result.bg)).toBeGreaterThanOrEqual(4.5);
    await context.close();
  });

  test("sin JavaScript se ve el contenido", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    await context.close();
  });
});

test.describe("logo", () => {
  test.use({ colorScheme: "light" });

  test("la flecha va en ignite y Social en tinta, aunque el dispositivo esté en claro", async ({
    page,
  }) => {
    await page.goto("/");
    const nav = page.locator(".se-nav");
    expect(
      await nav.locator(".ex-logo-accent-gradient").evaluate((el) => getComputedStyle(el).stroke),
    ).toBe("rgb(255, 91, 46)");
    const social = nav.locator(".se-logo-social");
    expect(await social.evaluate((el) => getComputedStyle(el).backgroundImage)).toBe("none");
    expect(await social.evaluate((el) => getComputedStyle(el).color)).toBe("rgb(244, 244, 242)");
  });

  test("los ids del degradé son únicos en la página", async ({ page }) => {
    await page.goto("/");
    const ids = await page.$$eval("linearGradient[id]", (nodes) => nodes.map((n) => n.id));
    expect(ids.length).toBeGreaterThan(1);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
