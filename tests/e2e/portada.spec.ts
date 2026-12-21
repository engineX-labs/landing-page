import { expect, test } from "@playwright/test";

const VERBS = ["Entendé", "Compará", "Decidí", "Mejorá"];

test.describe("portada", () => {
  test("un solo h1, con texto fijo para lectores de pantalla y los cuatro verbos", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1 .sr-only")).toHaveText(
      "Entendé, compará, decidí y mejorá lo que funciona en tus redes sin descifrar métricas",
    );
    await expect(page.locator("h1 .se-rotator > span")).toHaveText(VERBS);
    await expect(page.locator("h1 [aria-hidden='true']")).toHaveCount(1);
  });

  test("un solo botón primario en la portada", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#inicio .ex-btn-primary")).toHaveCount(1);
  });

  test("el degradé está en cada verbo y no en el contenedor: con background-clip del contenedor se verían todos a la vez", async ({
    page,
  }) => {
    await page.goto("/");
    const paint = await page.evaluate(() => {
      const bg = (el: Element) => getComputedStyle(el).backgroundImage;
      return {
        container: bg(document.querySelector(".se-rotator") as Element),
        verbs: [...document.querySelectorAll(".se-rotator > span")].map(bg),
      };
    });
    expect(paint.container).toBe("none");
    expect(paint.verbs).toHaveLength(4);
    for (const image of paint.verbs) expect(image).toContain("linear-gradient");
    // Y en todo momento hay, a lo sumo, un verbo visible.
    const visible = () =>
      page.$$eval(
        ".se-rotator > span",
        (spans) => spans.filter((s) => Number(getComputedStyle(s).opacity) > 0.5).length,
      );
    await expect.poll(visible).toBe(1);
  });

  test("el verbo cambia con el tiempo", async ({ page }) => {
    await page.goto("/");
    const current = () =>
      page.$$eval(".se-rotator > span", (spans) =>
        spans.findIndex((s) => Number(getComputedStyle(s).opacity) > 0.9),
      );
    await expect.poll(current, { timeout: 5000 }).toBeGreaterThanOrEqual(0);
    const first = await current();
    await expect.poll(current, { timeout: 8000 }).not.toBe(first);
  });
});
