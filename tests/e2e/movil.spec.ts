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

  test("sin huecos de más: entre secciones y en las tarjetas de pasos y de lo que te ahorrás", async ({
    page,
  }) => {
    await page.goto("/");
    const layout = await page.evaluate(() => {
      const box = (el: Element | null) => (el as Element).getBoundingClientRect();
      const step = document.querySelector(".se-step");
      const benefit = document.querySelector(".se-benefit");
      return {
        gap:
          box(document.querySelector("#como-title")).top -
          box(document.querySelector("#escena-informe")).bottom,
        stepNumberBeside:
          box(step?.querySelector(".se-step-n") ?? null).right <=
          box(step?.querySelector("h3") ?? null).left,
        benefitIconBeside:
          box(benefit?.querySelector(".se-benefit-icon") ?? null).right <=
          box(benefit?.querySelector("h3") ?? null).left,
      };
    });
    expect(layout.gap).toBeLessThanOrEqual(110);
    expect(layout.stepNumberBeside).toBe(true);
    expect(layout.benefitIconBeside).toBe(true);
  });
});
