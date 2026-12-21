import { expect, type Page, test } from "@playwright/test";
import { E2E_APP_URL } from "../../playwright.config";
import { renderedContrast } from "./helpers";

const whatsappButton = (page: Page) =>
  page.locator(".se-nav").getByRole("link", { name: "Hablar por WhatsApp" });

test.describe("vidrio y metal", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("el primario es uno solo, de metal, y lleva a la app en la misma pestaña", async ({
    page,
  }) => {
    await page.goto("/");
    const primary = page.locator(".ex-btn-primary");
    await expect(primary).toHaveCount(1);
    await expect(primary).toHaveClass(/se-metal/);
    await expect(primary).toHaveAttribute("href", E2E_APP_URL);
    expect(await primary.getAttribute("target")).toBeNull();
    await expect(primary).toHaveAccessibleName("Probar Social Engine");
  });

  test("en el celular el primario dice Probar y se sigue anunciando completo", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const primary = page.locator(".ex-btn-primary");
    await expect(primary).toHaveAccessibleName("Probar Social Engine");
    await expect(primary).toContainText(/^\s*Probar/);
    await expect(primary.locator(".se-cta-rest")).toBeHidden();
  });

  test("el botón de WhatsApp del encabezado es de vidrio", async ({ page }) => {
    await page.goto("/");
    const filter = await whatsappButton(page).evaluate((el) => getComputedStyle(el).backdropFilter);
    expect(filter).toContain("blur(18px)");
  });

  test("en equipos modestos el vidrio pasa a sólido", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "deviceMemory", { get: () => 2 });
    });
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/fx-lite/);
    const style = await whatsappButton(page).evaluate((el) => {
      const s = getComputedStyle(el);
      return { filter: s.backdropFilter, bg: s.backgroundColor };
    });
    expect(style).toEqual({ filter: "none", bg: "rgb(22, 26, 33)" });
  });

  test("con transparencia reducida el vidrio pasa a sólido", async ({ page }) => {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-transparency", value: "reduce" }],
    });
    await page.goto("/");
    const filter = await whatsappButton(page).evaluate((el) => getComputedStyle(el).backdropFilter);
    expect(filter).toBe("none");
  });

  test("con movimiento reducido el aro del metal no gira", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    const animation = await page
      .locator(".ex-btn-primary")
      .evaluate((el) => getComputedStyle(el, "::before").animationName);
    expect(animation).toBe("none");
    await context.close();
  });

  test("la primera pantalla tiene 8 vidrios o menos", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const glass = await page.evaluate(
      () =>
        [...document.querySelectorAll("body *")].filter((el) => {
          if (el.getClientRects().length === 0) return false; // display: none no cuesta
          const { top } = el.getBoundingClientRect();
          return getComputedStyle(el).backdropFilter !== "none" && top < window.innerHeight;
        }).length,
    );
    expect(glass).toBeGreaterThan(0);
    expect(glass).toBeLessThanOrEqual(8);
  });

  test("las etiquetas de la barra de secciones se leen pase lo que pase por detrás (≥ 4,5:1)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    // Lo más claro que pasa por detrás: blanco, el naranja de los botones y el beige de las fotos.
    for (const color of ["#ffffff", "#ff5b2e", "#c8b4a0"]) {
      await page.evaluate((color) => {
        const behind = document.getElementById("detras") ?? document.createElement("div");
        behind.id = "detras";
        behind.style.cssText = `position:fixed;inset:auto 0 0;height:180px;z-index:54;background:${color}`;
        document.body.append(behind);
      }, color);
      expect(await renderedContrast(page, ".se-dock-label")).toBeGreaterThanOrEqual(4.5);
    }
  });

  test("el anuncio lleva a la app", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.locator(".se-announce").getByRole("link", { name: "Probalo" }),
    ).toHaveAttribute("href", E2E_APP_URL);
  });
});
