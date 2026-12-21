// `npm run capturas`: las capturas de la app para las escenas del producto (ver el README).
import { expect, type Page, test } from "@playwright/test";
import { APP_PORT, ONBOARDING_PORT } from "./global-setup";
import {
  alInicio,
  armarPublicacion,
  completarCuestionario,
  esperarRespuesta,
  guardar,
} from "./pasos";

const ESCRITORIO = { width: 1280, height: 800 };
const CELULAR = { width: 430, height: 932 };

async function abrirApp(page: Page, port: number) {
  await page.goto(`http://127.0.0.1:${port}/`);
  await completarCuestionario(page);
}

/** Toca una pregunta sugerida y espera la respuesta completa con su publicación citada. */
async function preguntarMejorDelMes(page: Page) {
  await page.getByRole("button", { name: "¿Qué publiqué mejor este mes?" }).click();
  const citadas = page.getByRole("list", { name: "Publicaciones citadas" });
  await expect(citadas).toBeVisible({ timeout: 20_000 });
  await esperarRespuesta(page);
  return citadas;
}

test("escritorio", async ({ page }) => {
  await page.setViewportSize(ESCRITORIO);
  await abrirApp(page, APP_PORT);
  const fidel = page.getByLabel("Fidel", { exact: true });
  if (!(await fidel.isVisible()))
    await page.getByRole("link", { name: "Hablar con Fidel" }).click();
  await expect(fidel.getByRole("button", { name: "¿Qué publiqué mejor este mes?" })).toBeVisible();
  await alInicio(page);
  await guardar(page, "escritorio-calendario");

  const citadas = await preguntarMejorDelMes(page);
  await alInicio(page);
  await guardar(page, "escritorio-fidel");

  await citadas.getByRole("link").first().click();
  await expect(page.getByText("Análisis de Fidel")).toBeVisible();
  await guardar(page, "escritorio-detalle");

  await page.keyboard.press("Escape");
  await page.locator('button[aria-label^="Ver idea:"]').first().click();
  await expect(page.getByText("Copy propuesto")).toBeVisible();
  await guardar(page, "escritorio-ideas");

  await page.keyboard.press("Escape");
  await armarPublicacion(page);
  await guardar(page, "escritorio-programar");
});

test("celular", async ({ browser }) => {
  const context = await browser.newContext({ viewport: CELULAR, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await abrirApp(page, APP_PORT);

  const dia = page.locator('button[aria-label*="programada"][aria-label*="sugerida"]').first();
  await dia.click();
  await guardar(page, "celular-calendario");

  await page.getByRole("button", { name: "Hablar con Fidel" }).click();
  await page.getByRole("button", { name: "¿A qué hora me conviene publicar?" }).click();
  await expect(page.getByText(/mediana de alcance/)).toBeVisible({ timeout: 20_000 });
  await esperarRespuesta(page);
  // Debajo de la respuesta el chat queda vacío hasta el campo de texto.
  await guardar(page, "celular-fidel", { x: 0, y: 0, width: 430, height: 400 });

  await page.getByRole("button", { name: "Nueva conversación" }).click();
  const citadas = await preguntarMejorDelMes(page);
  await citadas.getByRole("link").first().click();
  await expect(page.getByText("Análisis de Fidel")).toBeVisible();
  await guardar(page, "celular-detalle");

  await page.keyboard.press("Escape");
  await page.locator('button[aria-label^="Ver idea:"]').first().click();
  await expect(page.getByText("Copy propuesto")).toBeVisible();
  await guardar(page, "celular-ideas");

  await page.keyboard.press("Escape");
  await armarPublicacion(page);
  await guardar(page, "celular-programar");
  await context.close();
});

test("onboarding", async ({ page }) => {
  await page.setViewportSize(ESCRITORIO);
  await abrirApp(page, ONBOARDING_PORT);
  const titulo = page.getByRole("heading", { name: "Conectá tus redes" });
  await expect(titulo).toBeVisible();
  // Recortadas al contenido: debajo de las dos redes la pantalla está vacía.
  await guardar(page, "escritorio-conectar", { x: 320, y: 0, width: 640, height: 400 });

  await page.setViewportSize(CELULAR);
  await expect(titulo).toBeVisible();
  await guardar(page, "celular-conectar", { x: 0, y: 0, width: 430, height: 350 });
});
