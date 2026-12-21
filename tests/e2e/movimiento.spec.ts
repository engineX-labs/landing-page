import { expect, test } from "@playwright/test";
import { demoQuestions, heroVerbs } from "../../src/lib/social-engine-content";

test.describe("movimiento", () => {
  test("la línea conectora se dibuja a medida que se scrollea", async ({ page }) => {
    await page.goto("/");
    const offset = () =>
      page.$eval("[data-connector]", (el) =>
        Number((el as HTMLElement).style.getPropertyValue("--offset")),
      );
    expect(await offset()).toBe(1);
    await page.locator("[data-connector]").scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 200);
    await expect.poll(offset).toBeLessThan(1);
  });

  test("la aurora se pausa fuera de pantalla", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#inicio")).not.toHaveClass(/is-paused/);
    await page.locator("#lista").scrollIntoViewIfNeeded();
    await expect(page.locator("#inicio")).toHaveClass(/is-paused/);
  });

  test("la línea conectora arranca debajo de las redes, sin cruzar los chips", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const chipsBottom = await page
      .locator(".se-networks-row")
      .evaluate((el) => el.getBoundingClientRect().bottom);
    const lineTop = await page
      .locator("[data-connector]")
      .evaluate((el) => el.getBoundingClientRect().top);
    expect(lineTop).toBeGreaterThanOrEqual(chipsBottom);
  });

  test("las redes son una fila quieta, sin carrusel", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".se-marquee")).toHaveCount(0);
    await expect(page.locator(".se-networks .lq-chip")).toHaveText(["Instagram", "TikTok"]);
    await expect(page.locator(".se-networks .lq-press")).toHaveCount(0);
  });

  test("con movimiento reducido no hay bucles ni desplazamientos, y todo se ve", async ({
    browser,
  }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");

    const state = await page.evaluate(() => {
      const name = (sel: string) => getComputedStyle(document.querySelector(sel) as Element);
      return {
        aurora: name(".se-aurora span").animationName,
        caret: name(".se-caret").display,
        reveal: [...document.querySelectorAll(".se-reveal")].map((el) => {
          const s = getComputedStyle(el);
          return [s.opacity, s.transform];
        }),
        connector: (
          document.querySelector("[data-connector]") as HTMLElement
        ).style.getPropertyValue("--offset"),
      };
    });
    expect(state.aurora).toBe("none");
    expect(state.caret).toBe("none");
    expect(
      state.reveal.every(([opacity, transform]) => opacity === "1" && transform === "none"),
    ).toBe(true);
    expect(Number(state.connector)).toBe(0);
    // El verbo queda fijo en el primero: a los 3 s ya se habría empezado a borrar.
    await page.waitForTimeout(3000);
    await expect(page.locator(".se-type-text")).toHaveText(heroVerbs[0]);
    await expect(page.locator(".se-demo-text")).toHaveText(demoQuestions[0]);
    await context.close();
  });

  test("con movimiento reducido nada se achica al presionar", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    for (const selector of [".se-chips a", ".se-metal", ".se-nav-whatsapp"]) {
      const el = page.locator(selector).first();
      const box = await el.boundingBox();
      await page.mouse.move((box?.x ?? 0) + 8, (box?.y ?? 0) + 8);
      await page.mouse.down();
      expect(await el.evaluate((node) => getComputedStyle(node).transform), selector).toBe("none");
      // Soltar fuera para no navegar.
      await page.mouse.move(1, 450);
      await page.mouse.up();
    }
  });

  test("sin JavaScript todo el contenido se ve", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("html")).not.toHaveClass(/\bjs\b/);
    const hidden = await page.$$eval(
      ".se-reveal, .se-stagger > *",
      (els) => els.filter((el) => Number(getComputedStyle(el).opacity) < 1).length,
    );
    expect(hidden).toBe(0);
    await expect(page.locator(".se-type-text")).toHaveText(heroVerbs[0]);
    await expect(page.locator(".se-demo-text")).toHaveText(demoQuestions[0]);
    await expect(page.getByRole("heading", { name: /Cómo funciona/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Probalo 14 días sin costo/ })).toBeVisible();
    await context.close();
  });
});
