import { expect, test } from "@playwright/test";

test.describe("módulos", () => {
  test("las flechas cambian la pestaña activa y su panel", async ({ page }) => {
    await page.goto("/");
    const tabs = page.getByRole("tab");
    await expect(tabs).toHaveCount(4);
    await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#panel-connect")).toBeVisible();

    await tabs.first().focus();
    await page.keyboard.press("ArrowDown");
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    await expect(tabs.nth(1)).toBeFocused();
    await expect(page.locator("#panel-report")).toBeVisible();
    await expect(page.locator("#panel-connect")).toBeHidden();

    await page.keyboard.press("End");
    await expect(page.locator("#panel-ideas")).toBeVisible();
    await page.keyboard.press("ArrowDown");
    await expect(page.locator("#panel-connect")).toBeVisible();
  });

  test("los botones anterior y siguiente recorren los módulos y mueven los puntos", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Módulo siguiente" }).click();
    await expect(page.locator("#panel-report")).toBeVisible();
    await expect(page.locator(".se-dot[data-active]")).toHaveCount(1);
    await page.getByRole("button", { name: "Módulo anterior" }).click();
    await page.getByRole("button", { name: "Módulo anterior" }).click();
    await expect(page.locator("#panel-ideas")).toBeVisible();
  });
});
