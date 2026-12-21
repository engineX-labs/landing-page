import { expect, test } from "@playwright/test";

test.describe("móvil", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("no hay scroll horizontal y el chat de demostración ocupa el ancho", async ({ page }) => {
    await page.goto("/");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    const box = await page.locator(".se-demo").boundingBox();
    expect(box?.width).toBeGreaterThan(300);
  });

  test("los chips del hero van en una sola fila que se desliza, sin mover la página", async ({
    page,
  }) => {
    await page.goto("/");
    const row = await page.locator(".se-chips").evaluate((list) => ({
      tops: [...list.querySelectorAll("a")].map((a) => Math.round(a.getBoundingClientRect().top)),
      scrolls: list.scrollWidth > list.clientWidth,
    }));
    expect(new Set(row.tops).size).toBe(1);
    expect(row.scrolls).toBe(true);
  });
});
