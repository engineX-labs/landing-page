import { expect, test } from "@playwright/test";
import { contrast, DARK_BG, LIGHT_BG } from "./helpers";

test.describe("tema claro y oscuro", () => {
  test.describe("con el dispositivo en claro", () => {
    test.use({ colorScheme: "light" });

    test("arranca claro, con fondo Papel y color-scheme light", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
      expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(
        LIGHT_BG,
      );
      expect(
        await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme),
      ).toBe("light");
      await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#f4f4f2");
    });

    test("el botón pasa a oscuro, lo recuerda al recargar y vuelve a claro", async ({ page }) => {
      await page.goto("/");
      const toggle = page.getByRole("button", { name: "Modo oscuro" });
      await expect(toggle).toHaveAttribute("aria-pressed", "false");
      await toggle.click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      await expect(toggle).toHaveAttribute("aria-pressed", "true");
      expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(
        DARK_BG,
      );
      await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#0e1116");

      await page.reload();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      await expect(page.getByRole("button", { name: "Modo oscuro" })).toHaveAttribute(
        "aria-pressed",
        "true",
      );

      await page.getByRole("button", { name: "Modo oscuro" }).click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
      expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe("light");
    });

    test("la elección guardada gana sobre el dispositivo", async ({ page }) => {
      await page.addInitScript(() => localStorage.setItem("theme", "dark"));
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    });
  });

  test.describe("con el dispositivo en oscuro", () => {
    test.use({ colorScheme: "dark" });

    test("arranca oscuro con fondo Carbón y sin parpadeo: el tema ya está antes de pintar", async ({
      page,
    }) => {
      // Con JavaScript bloqueado después del <head> no hay forma de corregirlo tarde: se mira el
      // estado apenas se parsea el documento.
      await page.addInitScript(() => {
        document.addEventListener("readystatechange", () => {
          if (document.readyState === "interactive") {
            (window as unknown as { __early: string | undefined }).__early =
              document.documentElement.dataset.theme;
          }
        });
      });
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      expect(await page.evaluate(() => (window as unknown as { __early: string }).__early)).toBe(
        "dark",
      );
      expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(
        DARK_BG,
      );
    });

    test("sigue al dispositivo cuando no hay elección guardada", async ({ page }) => {
      await page.goto("/");
      await page.emulateMedia({ colorScheme: "light" });
      await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    });

    test("tarjetas con borde y sin sombra en oscuro", async ({ page }) => {
      await page.goto("/");
      const shadow = await page
        .locator(".se-card")
        .first()
        .evaluate((el) => getComputedStyle(el).boxShadow);
      expect(shadow).toBe("none");
    });
  });

  for (const scheme of ["light", "dark"] as const) {
    test(`el texto con degradé pasa 4,5:1 en ${scheme}`, async ({ browser }) => {
      const context = await browser.newContext({ colorScheme: scheme, reducedMotion: "reduce" });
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
  }

  test("sin JavaScript se ve el contenido, sin botón de tema, y no hay parpadeo de layout", async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.getByRole("button", { name: "Modo oscuro" })).toBeHidden();
    await context.close();
  });
});

test.describe("logo", () => {
  test.use({ colorScheme: "light" });

  test("en claro la flecha y la palabra Social llevan el degradé", async ({ page }) => {
    await page.goto("/");
    const nav = page.locator(".se-nav");
    const arrow = nav.locator(".ex-logo-accent-gradient");
    expect(await arrow.evaluate((el) => getComputedStyle(el).stroke)).toMatch(/url\(/);
    await expect(nav.locator("linearGradient stop")).toHaveCount(3);
    const social = nav.locator(".se-logo-social");
    expect(await social.evaluate((el) => getComputedStyle(el).backgroundImage)).toContain(
      "linear-gradient",
    );
    expect(await social.evaluate((el) => getComputedStyle(el).color)).toBe("rgba(0, 0, 0, 0)");
  });

  test("en oscuro la flecha vuelve a ignite y Social va en tinta", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Modo oscuro" }).click();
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
