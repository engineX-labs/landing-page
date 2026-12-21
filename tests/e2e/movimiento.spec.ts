import { expect, test } from "@playwright/test";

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

  test("la aurora y el carrusel se pausan fuera de pantalla", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#inicio")).not.toHaveClass(/is-paused/);
    await page.locator("#lista").scrollIntoViewIfNeeded();
    await expect(page.locator("#inicio")).toHaveClass(/is-paused/);
    await expect(page.locator(".se-marquee")).toHaveClass(/is-paused/);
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
        marquee: name(".se-marquee-track").animationName,
        float: name(".se-float").animationName,
        verbs: [...document.querySelectorAll(".se-rotator > span")].map(
          (s) => getComputedStyle(s).display,
        ),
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
    expect(state.marquee).toBe("none");
    expect(state.float).toBe("none");
    expect(state.verbs).toEqual(["block", "none", "none", "none"]);
    expect(
      state.reveal.every(([opacity, transform]) => opacity === "1" && transform === "none"),
    ).toBe(true);
    expect(Number(state.connector)).toBe(0);
    await context.close();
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
    await expect(page.getByRole("heading", { name: /Cómo funciona/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Probalo 7 días sin costo/ })).toBeVisible();
    await context.close();
  });
});
