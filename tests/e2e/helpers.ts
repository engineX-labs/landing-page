import type { Page } from "@playwright/test";

/** Estilo del contorno del elemento con foco. */
export async function outlineOf(page: Page) {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el) return null;
    const s = getComputedStyle(el);
    return { style: s.outlineStyle, width: s.outlineWidth, offset: s.outlineOffset };
  });
}

export const DARK_BG = "rgb(14, 17, 22)";

/** Luminancia relativa y contraste WCAG de dos colores "rgb(r, g, b)". */
export function contrast(a: string, b: string) {
  const lum = (css: string) => {
    const [r, g, bl] = (css.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);
    const f = (v: number) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(bl);
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Contraste más bajo (percentil 5 de los píxeles) entre el color del texto de `selector` y lo que se ve
 * detrás de él en pantalla: saca una captura con ese texto transparente y la compara píxel a píxel.
 * Sirve para texto sobre vidrio, donde el fondo depende de lo que pase por detrás.
 */
export async function renderedContrast(page: Page, selector: string) {
  const items = await page.locator(selector).evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return { color: getComputedStyle(el).color, box: [r.x, r.y, r.width, r.height] };
    }),
  );
  const hide = await page.addStyleTag({
    content: `${selector} { color: transparent !important; }`,
  });
  const png = (await page.screenshot()).toString("base64");
  await hide.evaluate((node) => node.parentNode?.removeChild(node));
  const backgrounds = await page.evaluate(
    async ({ png, boxes }) => {
      const img = new Image();
      img.src = `data:image/png;base64,${png}`;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx?.drawImage(img, 0, 0);
      return boxes.map(([x, y, w, h]) => {
        const data =
          ctx?.getImageData(Math.round(x), Math.round(y), Math.round(w), Math.round(h)).data ?? [];
        const px: string[] = [];
        for (let i = 0; i < data.length; i += 4)
          px.push(`rgb(${data[i]}, ${data[i + 1]}, ${data[i + 2]})`);
        return px;
      });
    },
    { png, boxes: items.map((item) => item.box) },
  );
  let min = Number.POSITIVE_INFINITY;
  items.forEach((item, i) => {
    const ratios = backgrounds[i].map((bg) => contrast(item.color, bg)).sort((a, b) => a - b);
    if (ratios.length) min = Math.min(min, ratios[Math.floor(ratios.length * 0.05)]);
  });
  return min;
}
