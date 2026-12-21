// Pasos reutilizables para sacar las capturas de la app con sus datos de ejemplo.
import { expect, type Locator, type Page } from "@playwright/test";

const CARPETA = "src/assets/capturas";

/** Respuestas coherentes con los datos de ejemplo de la app (Casa Álamo, una marca de ropa). */
const RESPUESTAS: Record<string, string | string[]> = {
  "¿Cuál es el rubro?": "Indumentaria y accesorios",
  "¿Qué querés lograr principalmente con tus redes?": "Vender online",
  "¿Qué vendés y cuál es tu producto o servicio estrella?": "Ropa de diseño local",
  "¿En qué zona o ciudad estás?": "Palermo, CABA",
  "¿A quién le hablás?": "Mujeres de 25 a 40 que compran por Instagram",
  "¿Quién publica en tus redes?": "Yo",
  "¿Qué podés producir?": ["Fotos de producto", "Carruseles con texto"],
  "¿Con qué tono querés que hablemos?": "Cercano",
  "¿Hay temas o palabras que prefieras evitar?": "Precios",
};

export const TEXTO_PUBLICACION =
  "Tres prendas, un solo look. Mirá cómo cambia con el abrigo largo. Guardalo para tu próxima salida.";

async function contestar(page: Page, pregunta: string) {
  const respuesta = RESPUESTAS[pregunta];
  if (respuesta === undefined) {
    throw new Error(
      `El cuestionario tiene una pregunta nueva sin respuesta de ejemplo: «${pregunta}»`,
    );
  }
  const opciones = Array.isArray(respuesta) ? respuesta : [respuesta];
  const primera = page.locator("label", { hasText: opciones[0] });
  if (await primera.count()) {
    for (const opcion of opciones) await page.locator("label", { hasText: opcion }).first().click();
    return;
  }
  await page.locator("form textarea, form input[type=text]").first().fill(opciones.join(", "));
}

/** Completa el cuestionario del negocio, una pregunta por pantalla, hasta que desaparece. */
export async function completarCuestionario(page: Page) {
  const contador = page.getByText(/^Pregunta \d+ de \d+$/);
  await expect(contador).toBeVisible({ timeout: 30_000 });
  while (await contador.isVisible()) {
    const antes = await contador.textContent();
    const titulo = (await page.locator("form h2").first().textContent())?.trim() ?? "";
    await contestar(page, titulo);
    const boton = page.getByRole("button", { name: /^(Siguiente|Terminar)$/ });
    const ultimo = (await boton.textContent())?.trim() === "Terminar";
    await boton.click();
    if (ultimo) break;
    await expect(contador).not.toHaveText(antes ?? "");
  }
  await expect(contador).toBeHidden({ timeout: 15_000 });
}

/** Genera tres fotos de prenda (degradés de la paleta de portadas) y las carga en el panel. */
export async function subirImagenes(panel: Locator) {
  const archivos = await panel.page().evaluate(async () => {
    const paletas = [
      ["#d8cfc2", "#8d7b68"],
      ["#c9b8a6", "#5a4636"],
      ["#bfc7c4", "#4f5f5c"],
    ];
    const lista = [];
    for (const [i, [arriba, abajo]] of paletas.entries()) {
      const canvas = document.createElement("canvas");
      canvas.width = 800;
      canvas.height = 1000;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Sin canvas 2D para generar las fotos de ejemplo");
      const degrade = ctx.createLinearGradient(0, 0, 0, 1000);
      degrade.addColorStop(0, arriba);
      degrade.addColorStop(1, abajo);
      ctx.fillStyle = degrade;
      ctx.fillRect(0, 0, 800, 1000);
      const url = canvas.toDataURL("image/jpeg", 0.9);
      lista.push({ nombre: `look-${i + 1}.jpg`, base64: url.split(",")[1] });
    }
    return lista;
  });
  await panel.locator("input[type=file]").setInputFiles(
    archivos.map((a) => ({
      name: a.nombre,
      mimeType: "image/jpeg",
      buffer: Buffer.from(a.base64, "base64"),
    })),
  );
  await expect(panel.getByText("Subido", { exact: true })).toHaveCount(3, { timeout: 30_000 });
}

/** Completa «Nueva publicación»: Instagram, carrusel de tres fotos, texto y fecha en tres días. */
export async function armarPublicacion(page: Page) {
  await page.getByRole("button", { name: "Nueva publicación" }).click();
  const panel = page.getByRole("dialog", { name: "Nueva publicación" });
  await expect(panel).toBeVisible();
  await panel.locator("label", { hasText: "Instagram" }).first().click();
  await panel.locator("label", { hasText: /^Carrusel$/ }).click();
  await subirImagenes(panel);
  await panel
    .getByPlaceholder("Escribí el texto que acompaña la publicación")
    .fill(TEXTO_PUBLICACION);
  const fecha = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
  const iso = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;
  await panel.getByLabel("Fecha").fill(iso);
  await panel.getByLabel("Hora").fill("19:30");
  // La foto muestra el panel desde arriba (red, tipo y archivos), sin un campo con foco.
  await panel.evaluate((el) => {
    (document.activeElement as HTMLElement | null)?.blur();
    for (const node of [el, ...el.querySelectorAll<HTMLElement>("*")]) {
      if (node.scrollTop > 0) node.scrollTop = 0;
    }
  });
  return panel;
}

/** Vuelve la página arriba de todo (el calendario queda en pantalla). */
export async function alInicio(page: Page) {
  await page.evaluate(() => window.scrollTo(0, 0));
}

/** Espera a que Fidel termine de escribir su respuesta. */
export async function esperarRespuesta(page: Page) {
  await expect(page.getByRole("button", { name: "Detener respuesta" })).toHaveCount(0, {
    timeout: 30_000,
  });
}

/** Espera a que terminen las animaciones de la página antes de sacar la foto. */
export async function quieta(page: Page) {
  // Solo las que terminan: un spinner o un cursor en bucle no se esperan.
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().endTime !== Number.POSITIVE_INFINITY)
        .map((a) => a.finished.catch(() => undefined)),
    ),
  );
}

/** Guarda la captura en JPEG calidad 90 (a 2x por la configuración). */
export async function guardar(
  page: Page,
  nombre: string,
  clip?: { x: number; y: number; width: number; height: number },
) {
  await quieta(page);
  await page.screenshot({ path: `${CARPETA}/${nombre}.jpg`, type: "jpeg", quality: 90, clip });
}
