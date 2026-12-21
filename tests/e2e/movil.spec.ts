import { expect, test } from "@playwright/test";

test.describe("móvil", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("no hay scroll horizontal y el formulario ocupa el ancho", async ({ page }) => {
    await page.goto("/");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    const box = await page.locator('form[data-waitlist="hero"] .se-form').boundingBox();
    expect(box?.width).toBeGreaterThan(300);
  });
});
