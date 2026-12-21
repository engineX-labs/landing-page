import { expect, test } from "@playwright/test";
import { CAPTURED_SCENES, scenes } from "../../src/lib/social-engine-content";
import { renderedContrast } from "./helpers";

const sceneIds = scenes.map((scene) => `escena-${scene.key}`);

test.describe("escenas del producto", () => {
  test("la lista queda fija y marca la escena que se ve", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.locator("#escena-fidel").scrollIntoViewIfNeeded();
    await expect(page.locator('[data-scene-link="fidel"]')).toHaveAttribute("aria-current", "step");
    await expect(page.locator('[data-scene-link][aria-current="step"]')).toHaveCount(1);
    const listTop = await page
      .locator(".se-scene-list")
      .evaluate((el) => el.getBoundingClientRect().top);
    expect(listTop).toBeGreaterThan(0);
    expect(listTop).toBeLessThan(300);
  });

  test("las siete escenas están siempre en el DOM, en orden", async ({ page }) => {
    await page.goto("/");
    const ids = await page.$$eval('[id^="escena-"]', (els) => els.map((el) => el.id));
    expect(ids).toEqual(sceneIds);
    await expect(page.locator('[id^="escena-"][hidden]')).toHaveCount(0);
    await expect(page.locator('[role="tab"]')).toHaveCount(0);
  });

  for (const [label, width, height, prefix] of [
    ["escritorio", 1440, 900, "escritorio"],
    ["celular", 390, 844, "celular"],
  ] as const) {
    test(`las capturas son de la app y se ven nítidas (${label})`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      for (const key of CAPTURED_SCENES) {
        const scene = scenes.find((s) => s.key === key);
        const img = page.locator(`#escena-${key} img`);
        await img.scrollIntoViewIfNeeded();
        await expect(img).toHaveAttribute("alt", scene?.alt ?? "");
        await expect(img).toHaveAttribute("width", /^\d+$/);
        await expect(img).toHaveAttribute("height", /^\d+$/);
        await expect
          .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth))
          .toBeGreaterThan(0);
        expect(await img.evaluate((el: HTMLImageElement) => el.currentSrc)).toContain(
          `${prefix}-${key}`,
        );
        const mobileSource = page.locator(`#escena-${key} picture source:not([media])`);
        await expect(mobileSource).toHaveAttribute("srcset", /860w/);
      }
    });
  }

  test("en el celular el texto de cada escena se lee sobre su panel de vidrio (≥ 4,5:1)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    for (const scene of scenes) {
      const text = `#escena-${scene.key} .se-scene-text`;
      await page.locator(text).evaluate((el) => el.scrollIntoView({ block: "center" }));
      await page.waitForTimeout(400);
      expect(await renderedContrast(page, text), scene.key).toBeGreaterThanOrEqual(4.5);
    }
  });

  test("en escritorio cada captura queda centrada en su panel", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    // Sin la entrada (translateY de 12 px) de las capturas que todavía no aparecieron.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const offsets = await page.locator(".se-scene").evaluateAll((panels) =>
      panels.map((panel) => {
        const p = panel.getBoundingClientRect();
        const c = panel.querySelector(".se-capture")?.getBoundingClientRect();
        return c ? Math.abs(c.top - p.top - (p.bottom - c.bottom)) : 0;
      }),
    );
    for (const offset of offsets) expect(offset).toBeLessThanOrEqual(2);
  });

  test("en tableta va la captura de escritorio y no ocupa más de una pantalla", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/");
    const img = page.locator("#escena-calendario img");
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.currentSrc))
      .toContain("escritorio-calendario");
    const box = await img.boundingBox();
    expect(box?.height).toBeLessThan(600);
  });

  test("en el celular cada escena muestra su título, su texto y lo que te ahorrás", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    for (const scene of scenes) {
      const panel = page.locator(`#escena-${scene.key}`);
      await panel.scrollIntoViewIfNeeded();
      await expect(panel.locator("h3")).toHaveText(scene.title);
      await expect(panel.locator("h3")).toBeVisible();
      await expect(panel.getByText(scene.saves)).toBeVisible();
    }
  });

  test("el informe sigue con su pantalla de ejemplo", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#escena-informe .mk-window")).toHaveAttribute("aria-hidden", "true");
  });

  test("los chips del hero llegan a su escena", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.locator(".se-hero a.lq-chip", { hasText: "Ideas para esta semana" }).click();
    await expect(page).toHaveURL(/#escena-ideas$/);
    await expect(page.locator('[data-scene-link="ideas"]')).toHaveAttribute("aria-current", "step");
  });

  test("con movimiento reducido la captura no se desplaza", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    const picture = page.locator("#escena-ideas .se-capture");
    await picture.scrollIntoViewIfNeeded();
    expect(await picture.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
    await context.close();
  });

  test("sin JavaScript las capturas se ven", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    const picture = page.locator("#escena-ideas .se-capture");
    expect(await picture.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
    await context.close();
  });
});
