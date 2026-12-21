import { readdir, rm } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { E2E_APP_URL, E2E_WAITLIST_DIR } from "../../playwright.config";
import { ctaLabel } from "../../src/lib/social-engine-content";

test.describe("lista de espera", () => {
  test.beforeEach(async () => {
    await rm(E2E_WAITLIST_DIR, { recursive: true, force: true });
  });

  test("el endpoint rechaza un body inválido con 400 y el error del email", async ({ request }) => {
    const response = await request.post("/api/waitlist", { data: { email: "nope" } });
    expect(response.status()).toBe(400);
    expect((await response.json()).errors.email).toMatch(/Falta la @/);
  });

  test("un bot que completa el campo oculto recibe ok pero no se guarda", async ({ request }) => {
    const response = await request.post("/api/waitlist", {
      data: { email: "bot@x.com", company: "ACME" },
    });
    expect(response.status()).toBe(200);
    await expect(readdir(E2E_WAITLIST_DIR)).rejects.toThrow();
  });

  test("la página ya no tiene formularios de lista de espera, y el cierre lleva a la app", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("form[data-waitlist]")).toHaveCount(0);
    const cta = page.locator("#lista").getByRole("link", { name: ctaLabel });
    await expect(cta).toHaveAttribute("href", E2E_APP_URL);
    await expect(cta).toHaveClass(/\bex-btn-secondary\b/);
  });
});
