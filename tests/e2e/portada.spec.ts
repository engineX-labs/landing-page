import { expect, test } from "@playwright/test";
import { heroQuestions, heroTitleText, heroVerbs } from "../../src/lib/social-engine-content";

test.describe("portada", () => {
  test("el h1 se anuncia completo y la parte que se escribe está oculta", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(heroTitleText);
    await expect(page.locator('h1 [aria-hidden="true"] .se-type')).toHaveCount(1);
  });

  test("un solo botón primario en toda la página", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".ex-btn-primary")).toHaveCount(1);
  });

  test("el verbo se borra, se escribe letra por letra y cambia", async ({ page }) => {
    await page.goto("/");
    const typed = page.locator(".se-type-text");
    const text = () => typed.textContent().then((value) => value ?? "");
    await expect
      .poll(async () => (await text()).length, { timeout: 10_000 })
      .toBeLessThan(heroVerbs[0].length);
    await expect
      .poll(text, { timeout: 10_000 })
      .toMatch(new RegExp(`^(${heroVerbs.slice(1).join("|")})$`));
  });

  test("el degradé va en el verbo", async ({ page }) => {
    await page.goto("/");
    const typed = page.locator(".se-type-text");
    await expect(typed).toHaveClass(/\bse-grad\b/);
    const image = await typed.evaluate((el) => getComputedStyle(el).backgroundImage);
    expect(image).toContain("linear-gradient");
  });

  test("los chips llevan a su escena", async ({ page }) => {
    await page.goto("/");
    const chips = page.locator(".se-hero a.lq-chip");
    await expect(chips).toHaveCount(heroQuestions.length);
    for (const [i, chip] of heroQuestions.entries()) {
      await expect(chips.nth(i)).toHaveText(chip.label);
      await expect(chips.nth(i)).toHaveAttribute("href", chip.href);
    }
  });

  test("el chat de demostración es decorativo", async ({ page }) => {
    await page.goto("/");
    const demo = page.locator(".se-demo");
    await expect(demo).toHaveAttribute("aria-hidden", "true");
    await expect(
      demo.locator("input, textarea, button, a, [tabindex], [contenteditable]"),
    ).toHaveCount(0);
  });
});

test("el JavaScript de la página no carga el copy: las palabras que se escriben salen del HTML", async ({
  page,
  request,
}) => {
  await page.goto("/");
  // Los scripts chicos Astro los deja inline: se miran los dos tipos (menos el JSON-LD).
  const inline = await page.$$eval('script:not([src]):not([type="application/ld+json"])', (els) =>
    els.map((el) => el.textContent ?? ""),
  );
  const sources = await page.$$eval("script[src]", (els) =>
    els.map((el) => (el as HTMLScriptElement).src),
  );
  const external = await Promise.all(sources.map(async (src) => (await request.get(src)).text()));
  const code = [...inline, ...external];
  expect(code.some((js) => js.includes("data-words") || js.includes("dataset.words"))).toBe(true);
  for (const js of code) {
    expect(js).not.toContain("Te ahorrás");
    expect(js).not.toContain("Conectás una red");
  }
});
