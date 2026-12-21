import { expect, test } from "@playwright/test";
import { outlineOf } from "./helpers";

const LABELS = ["Inicio", "Producto", "Pasos", "Prueba", "Preguntas"];

test.describe("barra de secciones en escritorio", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("va a la izquierda y marca la sección visible", async ({ page }) => {
    await page.goto("/");
    const dock = page.getByRole("navigation", { name: "Secciones" });
    await expect(dock).toBeVisible();
    const box = await dock.boundingBox();
    expect(box?.x).toBeLessThan(80);

    await dock.getByRole("link", { name: "Pasos" }).click();
    await expect(page).toHaveURL(/#como-funciona$/);
    const current = dock.locator('[aria-current="location"]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveAccessibleName("Pasos");

    // El encabezado fijo no tapa el título de la sección.
    await expect
      .poll(async () => {
        const title = await page
          .getByRole("heading", { level: 2, name: /Cómo funciona/ })
          .boundingBox();
        const header = await page.locator(".se-nav-wrap").boundingBox();
        return (title?.y ?? 0) - ((header?.y ?? 0) + (header?.height ?? 0));
      })
      .toBeGreaterThanOrEqual(0);
  });

  test("el foco de los links de la barra es de 2px con 2px de separación", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Secciones" }).getByRole("link").first().focus();
    expect(await outlineOf(page)).toEqual({ style: "solid", width: "2px", offset: "2px" });
  });

  test("a 1280 px no se pega a la lista de escenas", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/");
    await page.locator("#escena-fidel").scrollIntoViewIfNeeded();
    const dock = await page.getByRole("navigation", { name: "Secciones" }).boundingBox();
    const list = await page.locator(".se-scene-list").boundingBox();
    expect((list?.x ?? 0) - ((dock?.x ?? 0) + (dock?.width ?? 0))).toBeGreaterThanOrEqual(16);
  });
});

test.describe("barra de secciones en el celular", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("va abajo, con etiquetas, y no tapa el pie", async ({ page }) => {
    await page.goto("/");
    const dock = page.getByRole("navigation", { name: "Secciones" });
    const box = await dock.boundingBox();
    expect(box?.y ?? 0).toBeGreaterThan(600);
    const bottom = (box?.y ?? 0) + (box?.height ?? 0);
    expect(bottom).toBeGreaterThan(744);
    expect(bottom).toBeLessThanOrEqual(844);
    for (const label of LABELS) await expect(dock.getByText(label, { exact: true })).toBeVisible();

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect
      .poll(async () => {
        const last = await page.locator("footer a").last().boundingBox();
        const bar = await dock.boundingBox();
        return (bar?.y ?? 0) - ((last?.y ?? 0) + (last?.height ?? 0));
      })
      .toBeGreaterThanOrEqual(0);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
