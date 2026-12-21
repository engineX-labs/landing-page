import { readdir, readFile, rm } from "node:fs/promises";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { E2E_WAITLIST_DIR } from "../../playwright.config";

test.describe("lista de espera", () => {
  test.beforeEach(async () => {
    await rm(E2E_WAITLIST_DIR, { recursive: true, force: true });
  });

  test("anotarse guarda el email con su origen y confirma", async ({ page }) => {
    await page.goto("/");
    const form = page.locator('form[data-waitlist="hero"]');
    await form.getByLabel("Tu email").fill("ana@tunegocio.com");
    await form.getByRole("button", { name: "Sumarme a la lista" }).click();

    await expect(form.getByRole("status")).toHaveText(/Listo, te anotamos/);
    const files = await readdir(E2E_WAITLIST_DIR);
    expect(files).toHaveLength(1);
    const saved = JSON.parse(await readFile(path.join(E2E_WAITLIST_DIR, files[0]), "utf8"));
    expect(saved).toMatchObject({ email: "ana@tunegocio.com", source: "hero" });
    expect(Date.parse(saved.receivedAt)).not.toBeNaN();
  });

  test("el formulario de cierre guarda con su propio origen", async ({ page }) => {
    await page.goto("/");
    const form = page.locator('form[data-waitlist="cierre"]');
    await form.getByLabel("Tu email").fill("beto@tunegocio.com");
    await form.getByRole("button", { name: "Sumarme a la lista" }).click();
    await expect(form.getByRole("status")).toBeVisible();
    const [file] = await readdir(E2E_WAITLIST_DIR);
    const saved = JSON.parse(await readFile(path.join(E2E_WAITLIST_DIR, file), "utf8"));
    expect(saved.source).toBe("cierre");
  });

  test("un email inválido muestra el error junto al campo y no guarda nada", async ({ page }) => {
    await page.goto("/");
    const form = page.locator('form[data-waitlist="hero"]');
    await form.getByLabel("Tu email").fill("ana@tunegocio");
    await form.getByRole("button", { name: "Sumarme a la lista" }).click();

    await expect(form.getByRole("alert")).toHaveText(/Falta el dominio del email/);
    await expect(form.getByLabel("Tu email")).toHaveAttribute("aria-invalid", "true");
    await expect(form.getByLabel("Tu email")).toBeFocused();
    await expect(readdir(E2E_WAITLIST_DIR)).rejects.toThrow();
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
});
