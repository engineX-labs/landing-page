import { expect, test } from "@playwright/test";
import { outlineOf } from "./helpers";

const LABELS = ["Inicio", "Producto", "Pasos", "Prueba", "Preguntas"];

test.describe("barra de secciones en escritorio", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("va a la izquierda y marca la sección visible", async ({ page }) => {
    await page.goto("/");
    const dock = page.getByRole("navigation", { name: "Secciones" });
    await expect(dock).toBeVisible();
    const box = await dock.boundingBox();
    expect(box?.x).toBeLessThan(80);

    await dock.getByRole("link", { name: "Pasos" }).click();
    await expect(page).toHaveURL(/#como-funciona$/);
    const current = dock.locator('[aria-current="location"]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveAccessibleName("Pasos");

    // El encabezado fijo no tapa el título de la sección.
    await expect
      .poll(async () => {
        const title = await page
          .getByRole("heading", { level: 2, name: /Cómo funciona/ })
          .boundingBox();
        const header = await page.locator(".se-nav-wrap").boundingBox();
        return (title?.y ?? 0) - ((header?.y ?? 0) + (header?.height ?? 0));
      })
      .toBeGreaterThanOrEqual(0);
  });

  test("el foco de los links de la barra es de 2px con 2px de separación", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Secciones" }).getByRole("link").first().focus();
    expect(await outlineOf(page)).toEqual({ style: "solid", width: "2px", offset: "2px" });
  });

  test("el encabezado es transparente arriba y se separa del contenido al scrollear", async ({
    page,
  }) => {
    await page.goto("/");
    const fade = () =>
      page.locator(".se-nav-wrap").evaluate((el) => getComputedStyle(el, "::before").opacity);
    await expect.poll(fade).toBe("0");
    await page.mouse.wheel(0, 900);
    await expect.poll(fade).toBe("1");
  });

  test("a 1280 px no se pega a la lista de escenas", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/");
    await page.locator("#escena-fidel").scrollIntoViewIfNeeded();
    const dock = await page.getByRole("navigation", { name: "Secciones" }).boundingBox();
    const list = await page.locator(".se-scene-list").boundingBox();
    expect((list?.x ?? 0) - ((dock?.x ?? 0) + (dock?.width ?? 0))).toBeGreaterThanOrEqual(16);
  });
});

test.describe("barra de secciones en el celular", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("va abajo, con etiquetas, y no tapa el pie", async ({ page }) => {
    await page.goto("/");
    const dock = page.getByRole("navigation", { name: "Secciones" });
    const box = await dock.boundingBox();
    expect(box?.y ?? 0).toBeGreaterThan(600);
    const bottom = (box?.y ?? 0) + (box?.height ?? 0);
    expect(bottom).toBeGreaterThan(744);
    expect(bottom).toBeLessThanOrEqual(844);
    for (const label of LABELS) await expect(dock.getByText(label, { exact: true })).toBeVisible();

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect
      .poll(async () => {
        const last = await page.locator("footer a").last().boundingBox();
        const bar = await dock.boundingBox();
        return (bar?.y ?? 0) - ((last?.y ?? 0) + (last?.height ?? 0));
      })
      .toBeGreaterThanOrEqual(0);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("al entrar por un link a la mitad o al saltar, marca la sección donde está", async ({
    page,
  }) => {
    const current = page
      .getByRole("navigation", { name: "Secciones" })
      .locator('[aria-current="location"]');
    await page.goto("/#lista");
    await expect(current).toHaveAccessibleName("Preguntas");
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(current).toHaveAccessibleName("Inicio");
    await page.evaluate(() =>
      window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
    );
    await expect(current).toHaveAccessibleName("Preguntas");
  });

  test("a 320 px entra entera en la pantalla, con cada etiqueta dentro de su botón", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto("/");
    const fits = await page
      .getByRole("navigation", { name: "Secciones" })
      .locator("a")
      .evaluateAll((links) =>
        links.map((link) => {
          const a = link.getBoundingClientRect();
          const label = link.querySelector(".se-dock-label")?.getBoundingClientRect();
          const inside = !!label && label.left >= a.left - 0.5 && label.right <= a.right + 0.5;
          return a.left >= 0 && a.right <= window.innerWidth && inside;
        }),
      );
    expect(fits).toEqual([true, true, true, true, true]);
  });
});

test.describe("foco y landmarks", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  // Espera a que termine el scroll suave y devuelve dónde quedó el elemento con foco.
  async function focusedBox(page: import("@playwright/test").Page) {
    let last = -1;
    await expect
      .poll(async () => {
        const y = await page.evaluate(() => window.scrollY);
        const still = y === last;
        last = y;
        return still;
      })
      .toBe(true);
    return page.evaluate(() => {
      const r = document.activeElement?.getBoundingClientRect();
      return { top: r?.top ?? 0, bottom: r?.bottom ?? 0 };
    });
  }

  // Tabula (como una persona, no con focus(), que centra) hasta llegar al elemento.
  async function tabTo(page: import("@playwright/test").Page, selector: string, key: string) {
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press(key);
      await focusedBox(page);
      if (await page.evaluate((sel) => document.activeElement?.matches(sel), selector)) return;
    }
    throw new Error(`No se llegó con ${key} a ${selector}`);
  }

  test("al tabular hacia abajo, el foco no queda debajo de la barra de secciones", async ({
    page,
  }) => {
    await page.goto("/");
    await tabTo(page, "#preguntas details:nth-of-type(1) summary", "Tab");
    const focused = await focusedBox(page);
    const dock = await page.getByRole("navigation", { name: "Secciones" }).boundingBox();
    expect(focused.bottom).toBeLessThanOrEqual(dock?.y ?? 0);
  });

  test("al volver con Shift+Tab, el foco no queda debajo del encabezado", async ({ page }) => {
    await page.goto("/");
    await page.locator("footer a").last().focus();
    await focusedBox(page);
    await tabTo(page, "#preguntas details:nth-of-type(6) summary", "Shift+Tab");
    const focused = await focusedBox(page);
    const header = await page.locator(".se-nav-wrap").boundingBox();
    expect(focused.top).toBeGreaterThanOrEqual((header?.y ?? 0) + (header?.height ?? 0));
  });

  test("todo link que abre otra pestaña lo avisa", async ({ page }) => {
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const links = page.locator('a[target="_blank"]').filter({ visible: true });
      expect(await links.count()).toBeGreaterThan(0);
      for (const link of await links.all()) {
        await expect(link).toHaveAccessibleName(/\(se abre en otra pestaña\)$/);
      }
    }
  });

  test("todo el contenido está dentro de un landmark", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("banner")).toContainText("Hablar por WhatsApp");
    await expect(page.getByRole("complementary", { name: "Novedades" })).toBeVisible();
    const loose = await page.evaluate(() =>
      [...document.body.children]
        .filter((el) => !["SCRIPT", "STYLE", "TEMPLATE"].includes(el.tagName))
        .filter((el) => !el.matches(".skip-link") && getComputedStyle(el).display !== "none")
        .filter((el) => !["HEADER", "MAIN", "FOOTER", "NAV", "ASIDE"].includes(el.tagName))
        .filter((el) => !el.getAttribute("role"))
        .map((el) => el.outerHTML.slice(0, 80)),
    );
    expect(loose).toEqual([]);
  });
});
