// Destino del botón «Probar Social Engine»: la app. Se resuelve al hacer el build, como el WhatsApp.

/** La app de producción. El botón va acá si `APP_URL` no está o no es válida. */
export const DEFAULT_APP_URL = "https://socialengine.nlabs.com.ar/";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);

/** URL https (o http hacia localhost) normalizada; cualquier otra cosa da `undefined`. */
export function resolveAppUrl(raw: string | undefined): string | undefined {
  const value = raw?.trim() ?? "";
  // `new URL("https:host")` también parsea: se exigen las dos barras para no aceptar typos.
  if (!/^https?:\/\//i.test(value)) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol === "https:") return url.href;
    if (url.protocol === "http:" && LOCAL_HOSTS.has(url.hostname)) return url.href;
    return undefined;
  } catch {
    return undefined;
  }
}

/** El link del botón: la variable si es válida; si no, la app de producción (y avisa en el build). */
export function appHref(raw: string | undefined): string {
  const resolved = resolveAppUrl(raw);
  if (resolved) return resolved;
  if (raw?.trim()) {
    console.warn(
      `[build] APP_URL no es una URL https válida: el botón Probar usa ${DEFAULT_APP_URL}`,
    );
  }
  return DEFAULT_APP_URL;
}
