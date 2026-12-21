import { expect, test } from "@playwright/test";
import { E2E_SITE_URL } from "../../playwright.config";
import { ctaLabel } from "../../src/lib/social-engine-content";
import { outlineOf } from "./helpers";

test.describe("accesibilidad y SEO", () => {
  test("el foco de los controles es de 2px sólido con 2px de separación", async ({ page }) => {
    await page.goto("/");
    await page.locator("[data-scene-link]").first().focus();
    await page.keyboard.press("Tab");
    expect(await outlineOf(page)).toEqual({ style: "solid", width: "2px", offset: "2px" });
    await page.locator(".se-hero a.lq-chip").first().focus();
    expect(await outlineOf(page)).toEqual({ style: "solid", width: "2px", offset: "2px" });
  });

  test("los mockups son decorativos y no se anuncian", async ({ page }) => {
    await page.goto("/");
    const exposed = await page.$$eval(
      ".mk-window",
      (els) => els.filter((el) => el.getAttribute("aria-hidden") !== "true").length,
    );
    expect(exposed).toBe(0);
  });

  test("lleva su JSON-LD de SoftwareApplication y su canonical en la raíz", async ({ page }) => {
    await page.goto("/");
    const graph = await page.$$eval('script[type="application/ld+json"]', (nodes) =>
      nodes.flatMap((n) => JSON.parse(n.textContent ?? "{}")["@graph"]),
    );
    const types = graph.map((node: { "@type": unknown }) => node["@type"]);
    expect(types).toContain("SoftwareApplication");
    expect(types).toContain("FAQPage");
    const faq = graph.find((node: { "@type": string }) => node["@type"] === "FAQPage");
    expect(faq.mainEntity[0].name).toBe("¿Qué es Social Engine?");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${E2E_SITE_URL}/`);
    await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute(
      "content",
      "Social Engine",
    );
  });

  test("el sitemap tiene solo la raíz y llms.txt resume Social Engine", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain(`<loc>${E2E_SITE_URL}/</loc>`);
    expect(sitemap).not.toContain("/social-engine");
    const llms = await (await request.get("/llms.txt")).text();
    expect(llms.startsWith("# Social Engine")).toBe(true);
    expect(llms).toContain(`- [${ctaLabel}](${E2E_SITE_URL}/#lista)`);
    expect(llms).not.toMatch(/a medida|Freggiaro|Reservo/i);
  });

  test("robots.txt bloquea la API y apunta al sitemap del dominio", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Disallow: /api/");
    expect(robots).toContain(`Sitemap: ${E2E_SITE_URL}/sitemap.xml`);
  });

  test("lo que se eliminó ya no existe: /social-engine, la demo y el contacto", async ({
    request,
  }) => {
    expect((await request.get("/social-engine")).status()).toBe(404);
    expect((await request.get("/demo/freggiaro")).status()).toBe(404);
    expect((await request.post("/api/contact", { data: {} })).status()).toBe(404);
  });
});
