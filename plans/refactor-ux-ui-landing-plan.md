# Refactor UX/UI de la landing de Social Engine: plan de implementación

> **Para agentes:** SUB-SKILL REQUERIDA: usar superpowers:subagent-driven-development o superpowers:executing-plans
> para ejecutar este plan tarea por tarea. Los pasos usan casillas (`- [ ]`) para seguir el avance.

**Objetivo:** la landing de Social Engine con la estructura y la técnica de polaris.la (vidrio en capas, metal,
barra de secciones, escenas que cambian al scrollear, verbo que se escribe), la marca de engineX en Carbón,
capturas reales de la app y el botón «Probar Social Engine» hacia `https://socialengine.nlabs.com.ar`.

**Arquitectura:** se evoluciona la landing actual (Astro 7 prerenderizado). El copy sigue en
`src/lib/social-engine-content.ts`; la lógica pura nueva va en `src/lib/` con tests de Vitest; las interacciones
en `src/scripts/social-engine.ts`; el vidrio en una hoja propia. Las capturas salen de la app real con un script
de Playwright que levanta el front con sus datos de ejemplo, y se sirven con `astro:assets`.

**Stack:** Astro 7, Tailwind 4 (solo utilidades de tokens), TypeScript estricto, Vitest, Playwright (Chrome),
Biome. Sin dependencias nuevas.

**Diseño:** `plans/refactor-ux-ui-landing-diseno.md` (leerlo antes de cada tarea: tiene tokens, tiempos, escenas y
copy). Galería aprobada de referencia: las seis escenas de la sección 6.1.

## Restricciones globales

- Rama `feature/refactor-ux-ui-landing` desde `main`. Nada directo en `main`. Sin push ni PR sin el sí de Nahuel.
- Commits en español, estilo convencional (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`), terminados en
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Ningún archivo nuevo o tocado pasa de 300 líneas; ninguna función, de 50.
- Tokens, nunca hex en componentes (salvo las paradas del degradé y el metal, que ya son constantes de marca).
- Solo Carbón y Plus Jakarta Sans.
- Copy: voseo, primera persona del plural, sentence case, sin emojis ni exclamaciones en titulares; «engineX»,
  «Social Engine». Redes: Instagram y TikTok. Prueba: `trialLength` («14 días»). Sin precios, cifras de uso ni
  testimonios.
- Movimiento: solo `transform` y `opacity` (y color de fondo del vidrio al pasar el mouse); presionar 100 ms
  `ease-out`; soltar 420 ms `cubic-bezier(.34, 1.22, .5, 1)`; nunca `ease-in`; hover solo con
  `(hover: hover) and (pointer: fine)`.
- Un solo `.ex-btn-primary` en la página (el de metal del encabezado) y un solo `h1`.
- Foco: 2 px sólido `--focus-ring` con 2 px de separación en todo lo clickeable.
- Cada tarea cierra con `npm run lint`, `npm test` y, si toca la página, `npm run test:e2e` en verde.

## Revisión: lo que más puede fallar

1. **`APP_URL` vacía, con `http://` público o mal escrita en Vercel** → el botón va igual a
   `https://socialengine.nlabs.com.ar`, nunca a un link roto, y el build avisa. Test: Tarea 3, `appHref`.
2. **iPhone con mucho vidrio**: Safari no informa `deviceMemory`, así que `fx-lite` no lo salva → como mucho 8
   elementos con `backdrop-filter` en la primera pantalla. Test: Tarea 7, «la primera pantalla tiene 8 vidrios o menos».
3. **La barra de secciones abajo tapa el pie o el botón de Fidel en el celular**. Tests: Tarea 6, «el pie queda por
   encima de la barra» y «el botón de Fidel queda arriba de la barra».
4. **Lector de pantalla o movimiento reducido con el verbo que se escribe**. Tests: Tarea 7, nombre accesible del
   `h1` completo y verbo fijo sin cursor con movimiento reducido.
5. **Capturas borrosas en un iPhone o que hacen saltar la página al cargar** → la fuente de celular ofrece 860 w y
   cada `img` lleva `width` y `height`. Test: Tarea 9, «las capturas son de la app y se ven nítidas».

---

### Task 1: rama, dependencias y e2e divididos

**Archivos:**
- Crear: `tests/e2e/helpers.ts`, `tests/e2e/portada.spec.ts`, `tests/e2e/api.spec.ts`, `tests/e2e/producto.spec.ts`,
  `tests/e2e/movimiento.spec.ts`, `tests/e2e/seo.spec.ts`, `tests/e2e/movil.spec.ts`, `tests/e2e/tema.spec.ts`
- Borrar: `tests/e2e/social-engine.spec.ts`

**Interfaces:**
- Produce: `tests/e2e/helpers.ts` exporta `outlineOf(page)`, `contrast(a, b)`, `LIGHT_BG`, `DARK_BG`.

- [ ] **Paso 1:** `git switch -c feature/refactor-ux-ui-landing` y `npm ci` (no hay `node_modules`).
- [ ] **Paso 2:** `npm run lint && npm test && npm run build && npm run test:e2e` → todo en verde antes de tocar nada.
  Si algo falla en `main`, parar y avisar.
- [ ] **Paso 3: dividir los e2e sin cambiar ningún test.** Cada `describe` de `social-engine.spec.ts` pasa a su
  archivo: «portada» → `portada.spec.ts`; «lista de espera» → `api.spec.ts`; «módulos» → `producto.spec.ts`;
  «movimiento» → `movimiento.spec.ts`; «accesibilidad y SEO» → `seo.spec.ts`; «móvil» → `movil.spec.ts`; «tema
  claro y oscuro» y «logo» → `tema.spec.ts`. `outlineOf`, `contrast`, `LIGHT_BG` y `DARK_BG` van a `helpers.ts`.
- [ ] **Paso 4:** `npm run test:e2e` → mismos tests, todos en verde.
- [ ] **Paso 5:** commit `test: divide los e2e de la landing por tema`.

### Task 2: solo Carbón

**Archivos:**
- Borrar: `src/lib/theme.ts`, `tests/unit/theme.test.ts`, `src/components/social-engine/ThemeToggle.astro`
- Modificar: `src/layouts/Base.astro`, `src/components/social-engine/SeNav.astro`, `src/scripts/social-engine.ts`
  (borra `setupTheme`), `src/styles/social-engine.css` (borra las reglas de `html[data-theme="light"]`),
  `src/components/social-engine/SocialEngineLogo.astro` (borra su regla de claro), `src/lib/site.ts`,
  `tests/e2e/tema.spec.ts`, `tests/e2e/helpers.ts` (borra `LIGHT_BG` si queda sin uso)
- No tocar: `src/components/Logo.astro` (componente del sistema de diseño; su regla de claro queda inerte).

**Interfaces:**
- Produce: `THEME_COLOR = "#0e1116"` (carbón) en `site.ts`, para `<meta name="theme-color">`.

- [ ] **Paso 1: test que falla.** En `tema.spec.ts`, los tests de «con el dispositivo en claro» y «con el dispositivo
  en oscuro» se reemplazan por uno, con `test.use({ colorScheme: "light" })`:
  «la página es siempre Carbón, aunque el dispositivo esté en claro»: `html` no tiene `data-theme`; el
  `backgroundColor` de `body` es `rgb(14, 17, 22)`; `[data-theme-toggle]` cuenta 0;
  `meta[name="color-scheme"]` tiene `content="dark"`. El test de contraste del degradé queda solo en oscuro. Los de
  «logo» quedan como están, en oscuro.
- [ ] **Paso 2:** `npx playwright test tema` → FALLA (con el dispositivo en claro la página pasa a Papel).
- [ ] **Paso 3: implementar.** `Base.astro`: sin `themeInitScript`, `<meta name="color-scheme" content="dark">`,
  `theme-color` con `THEME_COLOR`. `SeNav` sin `ThemeToggle`. Borrar `setupTheme` y su llamada, los archivos de la
  lista y las reglas de claro (incluido `color-scheme: light`).
- [ ] **Paso 4:** `rg -n 'data-theme|theme\.ts|ThemeToggle|setupTheme' src tests` → solo `Logo.astro`.
  `npm run lint && npm test && npx playwright test` → todo en verde.
- [ ] **Paso 5:** commit `refactor: la landing queda solo en Carbón y sin botón de tema`.

### Task 3: link de la app (`APP_URL`)

**Archivos:**
- Crear: `src/lib/app-link.ts`, `tests/unit/app-link.test.ts`
- Modificar: `src/lib/site.ts`, `src/lib/social-engine-content.ts`, `.env.example`, `README.md` (tabla de variables),
  `playwright.config.ts`, `tests/e2e/helpers.ts`

**Interfaces:**
- Produce, en `app-link.ts`: `DEFAULT_APP_URL = "https://socialengine.nlabs.com.ar/"`;
  `resolveAppUrl(raw: string | undefined): string | undefined`; `appHref(raw: string | undefined): string`.
  En `site.ts`: `appUrl: string`. En el contenido: `ctaLabel = "Probar Social Engine"`, `ctaShortLabel = "Probar"`.
  En `tests/e2e/helpers.ts`: `export const E2E_APP_URL = "https://app.enginex.test/"` (la importa
  `playwright.config.ts`).

- [ ] **Paso 1: tests que fallan** (`app-link.test.ts`):
  - `resolveAppUrl("https://socialengine.nlabs.com.ar")` → `"https://socialengine.nlabs.com.ar/"`
  - `resolveAppUrl("  https://app.x.com/entrar  ")` → `"https://app.x.com/entrar"`
  - `resolveAppUrl("http://localhost:5173")` → `"http://localhost:5173/"`; `"http://127.0.0.1:5173"` igual
  - `resolveAppUrl("http://app.x.com")`, `"app.x.com"`, `"https:socialengine.nlabs.com.ar"`,
    `"javascript:alert(1)"`, `""`, `undefined` → `undefined`
  - `appHref(undefined)` y `appHref("")` → `DEFAULT_APP_URL`, sin aviso
  - `appHref("app.x.com")` → `DEFAULT_APP_URL` y `console.warn` llamado una vez con un texto que contiene `APP_URL`
  - `appHref("https://otra.app/")` → `"https://otra.app/"`
- [ ] **Paso 2:** `npx vitest run tests/unit/app-link.test.ts` → FALLA (no existe el módulo).
- [ ] **Paso 3: implementar.** `resolveAppUrl` con `new URL()` dentro de `try`: `https:` siempre; `http:` solo si el
  host es `localhost` o `127.0.0.1`; devuelve `url.href`. Ojo: `new URL("https:socialengine.nlabs.com.ar")` parsea
  bien, así que además exigir que el texto empiece con `https://` o `http://`. `appHref` devuelve el resuelto o
  `DEFAULT_APP_URL`; si `raw` tiene texto y no resuelve, `console.warn("[build] APP_URL no es una URL https válida: el botón Probar usa " + DEFAULT_APP_URL)`.
  `site.ts`: `export const appUrl = appHref(process.env.APP_URL)`.
- [ ] **Paso 4: documentar.** `.env.example`: `APP_URL=` con el comentario «URL pública de la app de Social Engine
  (https). El botón Probar lleva ahí. Por defecto https://socialengine.nlabs.com.ar. Se usa en el build.». README:
  `| \`APP_URL\` | Build | URL pública de la app (https). Destino del botón «Probar Social Engine». Si no es válida, el build avisa y usa la de por defecto. | https://socialengine.nlabs.com.ar |`.
  `playwright.config.ts`: pasar `E2E_APP_URL` en `webServer.env.APP_URL`.
- [ ] **Paso 5:** `npm test` → PASA, incluido `env-docs.test.ts`.
- [ ] **Paso 6:** commit `feat: APP_URL para el botón Probar, con la app de producción por defecto`.

### Task 4: capturas reales de la app

**Archivos:**
- Crear: `playwright.capturas.config.ts`, `scripts/capturas/app/clerk-stub.tsx`, `scripts/capturas/servidor-app.ts`,
  `scripts/capturas/global-setup.ts`, `scripts/capturas/pasos.ts`, `scripts/capturas/capturas.spec.ts`,
  `src/assets/capturas/{escritorio,celular}-{conectar,calendario,fidel,detalle,ideas,programar}.jpg` (los genera
  el script), `tests/unit/capturas.test.ts`
- Modificar: `package.json` (script `capturas`), `tsconfig.json` (`exclude` suma `scripts/capturas/app`),
  `src/lib/social-engine-content.ts`, `.env.example`, `README.md` (variable `FRONTEND_DIR` y sección «Capturas de la
  app»)
- Referencia: el stub y el lanzador que se probaron el 20/12 están en el scratchpad de esa sesión
  (`captura/clerk-stub.tsx`, `captura/servidor.mjs`); este plan los describe completos por si ya no están.

**Interfaces:**
- Produce, en el contenido: `type SceneKey = "conectar" | "calendario" | "fidel" | "detalle" | "ideas" | "programar" | "informe"`;
  `scenes: readonly { key: SceneKey; title: string; text: string; saves: string; alt?: string }[]` con el orden y el
  copy de la sección 8 del diseño (`alt` en las seis con captura, no en `informe`);
  `CAPTURED_SCENES: readonly SceneKey[]` (las seis primeras). `modules` sigue hasta la Tarea 9.
- Produce, en `servidor-app.ts`: `startFrontend(opts: { frontendDir: string; port: number; mockEstado: "completed" | "ready_for_oauth" }): Promise<() => Promise<void>>`.
- Puertos: `5199` (app completa) y `5198` (onboarding en «Conectá tus redes»).

- [ ] **Paso 1: test que falla** (`capturas.test.ts`): para cada clave de `CAPTURED_SCENES`, existen
  `src/assets/capturas/escritorio-<clave>.jpg` y `celular-<clave>.jpg` (con `node:fs`), empiezan con los bytes
  JPEG `FF D8 FF` y la escena tiene `alt` no vacío; `informe` no tiene `alt`. Las claves de `scenes` son, en orden,
  `conectar, calendario, fidel, detalle, ideas, programar, informe`.
- [ ] **Paso 2:** `npx vitest run tests/unit/capturas.test.ts` → FALLA.
- [ ] **Paso 3: stub de Clerk** (`scripts/capturas/app/clerk-stub.tsx`, solo para las capturas): `ClerkProvider`
  que renderiza sus hijos; `useAuth()` → `{ isLoaded: true, isSignedIn: true, getToken: async () => "token-capturas", signOut: async () => {} }`;
  `useUser()` → `{ isLoaded: true, user: { id: "user_capturas", fullName: "Casa Álamo", setProfileImage: async () => ({}) } }`;
  `UserButton` = círculo de 28 px con el degradé ignite → magenta, con `UserButton.MenuItems` (devuelve los hijos) y
  `UserButton.Action` (devuelve `null`); `SignIn`, `SignUp` y `Waitlist` devuelven `null`.
- [ ] **Paso 4: lanzador** (`servidor-app.ts`). `startFrontend` hace `spawn("node", ["--input-type=module"], { cwd: frontendDir, env })`
  y le pasa por `stdin` este módulo (con `import "vite"` resuelto desde el front, por eso va por `stdin` y con
  `cwd` en el front):

```js
import { createServer } from "vite";
const server = await createServer({
  configFile: "./vite.config.ts",
  resolve: { alias: [{ find: /^@clerk\/react$/, replacement: process.env.CLERK_STUB }], dedupe: ["react", "react-dom"] },
  server: { port: Number(process.env.PORT), strictPort: true, host: "127.0.0.1", fs: { allow: [".", process.env.CLERK_STUB_DIR] } },
});
await server.listen();
```

  `env`: el de `process.env` más `CLERK_STUB` y `CLERK_STUB_DIR` (rutas absolutas del stub), `PORT`,
  `VITE_CLERK_PUBLISHABLE_KEY="pk_test_capturas"` (no es una clave real), `VITE_API_URL=""` (fuerza los datos de
  ejemplo aunque el front tenga un `.env.local`), `VITE_PUBLICACION_HABILITADA="true"` y `VITE_MOCK_ESTADO`.
  Espera a que `http://127.0.0.1:<port>/` responda 200 (hasta 60 s; si no, mata el proceso y tira un error con la
  salida). Devuelve una función que mata el proceso. `global-setup.ts` lee `FRONTEND_DIR` (por defecto
  `../frontend-social-engine`, resuelto desde la raíz), verifica que exista `vite.config.ts` ahí (si no, error
  claro), levanta los dos servidores con `Promise.all` y devuelve el cierre de los dos.
- [ ] **Paso 5: configuración.** `playwright.capturas.config.ts`: `testDir: "scripts/capturas"`, `workers: 1`,
  `timeout: 120_000`, `globalSetup`, `use: { channel: "chrome", colorScheme: "dark", deviceScaleFactor: 2 }`.
  `package.json`: `"capturas": "playwright test -c playwright.capturas.config.ts"`.
- [ ] **Paso 6: pasos** (`pasos.ts`), cada uno con `expect` que espere su resultado, no `waitForTimeout`:
  - `completarCuestionario(page)`: mientras se vea «Pregunta N de M», elige la opción y escribe el texto coherente
    con una marca de ropa (rubro «Indumentaria y accesorios», objetivo «Vender online», producto «Ropa de diseño
    local», zona «Palermo, CABA», público «Mujeres de 25 a 40 que compran por Instagram», quién publica la primera
    opción, qué podés producir «Fotos de producto» y «Carruseles con texto», tono la primera opción, temas a evitar
    «Precios») y toca «Siguiente» o «Terminar».
  - `subirImagenes(page)`: genera en la página, con `canvas`, tres JPG de 800 × 1000 con degradés de la paleta de
    portadas de la app (`#d8cfc2 → #8d7b68`, `#c9b8a6 → #5a4636`, `#bfc7c4 → #4f5f5c`) y los carga en el
    `input[type=file]` del panel con `DataTransfer`; espera tres «Subido».
  - `guardar(page, nombre, clip?)`: `page.screenshot({ path: "src/assets/capturas/<nombre>.jpg", type: "jpeg", quality: 90, clip })`.
- [ ] **Paso 7: capturas** (`capturas.spec.ts`), tres tests:
  - «escritorio» (1280 × 800, puerto 5199): cuestionario → `escritorio-calendario` con Fidel en su bienvenida;
    tocar «¿Qué publiqué mejor este mes?» y esperar la lista «Publicaciones citadas» → `escritorio-fidel`; tocar la
    publicación citada y esperar «Análisis de Fidel» → `escritorio-detalle`; cerrar, tocar el primer
    `button[aria-label^="Ver idea:"]` y esperar «Copy propuesto» → `escritorio-ideas`; cerrar, «Nueva publicación»,
    Instagram, Carrusel, `subirImagenes`, texto «Tres prendas, un solo look. Mirá cómo cambia con el abrigo largo.
    Guardalo para tu próxima salida.», fecha de hoy + 3 días a las 19:30 → `escritorio-programar`.
  - «celular» (430 × 932, puerto 5199): cuestionario; tocar el día cuyo `aria-label` contiene «programada» y
    «sugerida» y llevar su lista a la vista → `celular-calendario`; «Hablar con Fidel», «¿A qué hora me conviene
    publicar?» y esperar la respuesta → `celular-fidel`; nueva conversación, «¿Qué publiqué mejor este mes?», tocar
    la cita → `celular-detalle`; la idea del día elegido → `celular-ideas`; «Nueva publicación» con lo mismo que en
    escritorio → `celular-programar`.
  - «onboarding» (puerto 5198): cuestionario hasta «Conectá tus redes» → a 1280 × 800,
    `escritorio-conectar` con `clip: { x: 320, y: 0, width: 640, height: 800 }`; a 430 × 932, `celular-conectar`.
- [ ] **Paso 8:** `FRONTEND_DIR=../frontend-social-engine npm run capturas` → 12 archivos. Mirar cada uno (abrir
  la imagen) y compararlo con la galería aprobada: misma pantalla, nítida, sin animaciones a medio camino, con la
  etiqueta «Demo». Si alguna sale a medio animar, esperar el estado final con `expect` antes de `guardar`.
- [ ] **Paso 9: documentar.** `FRONTEND_DIR` en `.env.example` (comentado, «Solo para npm run capturas: carpeta del
  repo del front. Por defecto ../frontend-social-engine.») y en la tabla del README. Sección «Capturas de la app»
  en el README: qué hace `npm run capturas`, que usa los datos de ejemplo del front (MSW) y un stub de Clerk que
  vive solo en `scripts/capturas/app`, que no toca el repo del front, y que hay que correrlo con la rama del front
  que esté en producción.
- [ ] **Paso 10:** `npm run lint && npm test && npm run build` → en verde (el `exclude` evita que `astro check`
  revise el stub, que importa React).
- [ ] **Paso 11:** commit `feat: capturas reales de la app, reproducibles con npm run capturas`.

### Task 5: vidrio, metal y encabezado

**Archivos:**
- Crear: `src/styles/social-engine-glass.css`, `src/lib/fx-lite.ts`, `tests/unit/fx-lite.test.ts`,
  `tests/e2e/vidrio.spec.ts`
- Modificar: `src/pages/index.astro` (importa la hoja de vidrio después de `social-engine.css`; script de `fx-lite`
  en el slot `head`), `src/components/social-engine/SeNav.astro`, `AnnouncementBar.astro`,
  `src/styles/social-engine.css` (estilos del encabezado), `src/lib/social-engine-content.ts`,
  `tests/e2e/portada.spec.ts`

**Interfaces:**
- Consume: `appUrl` (`site.ts`), `ctaLabel`, `ctaShortLabel` (Tarea 3).
- Produce: clases `.lq`, `.lq-pill`, `.lq-icon`, `.lq-chip`, `.lq-panel`, `.lq-bar`, `.lq-press`, `.se-metal`;
  tokens `--lq-*`; `isLowEndDevice(deviceMemory: number | undefined, cores: number | undefined): boolean`,
  `FX_LITE_MAX_MEMORY_GB = 4`, `FX_LITE_MAX_CORES = 2` y `fxLiteInitScript: string` en `fx-lite.ts`;
  `announcementLink = "Probalo"`.

- [ ] **Paso 1: tests que fallan.** `fx-lite.test.ts`: `isLowEndDevice(4, 8)` y `(8, 2)` → `true`; `(8, 8)`,
  `(undefined, 8)` y `(undefined, undefined)` → `false`. `vidrio.spec.ts`:
  - «el primario es uno solo, de metal, y lleva a la app»: `.ex-btn-primary` cuenta 1, tiene `.se-metal`,
    `href` = `E2E_APP_URL`, sin `target`; su nombre accesible es «Probar Social Engine» a 1440 y a 390 px de ancho.
  - «el botón de WhatsApp del encabezado es de vidrio»: a 1440, su `backdropFilter` contiene `blur(18px)`.
  - «en equipos modestos el vidrio pasa a sólido»: `addInitScript` con
    `Object.defineProperty(navigator, "deviceMemory", { get: () => 2 })` → `html` tiene `fx-lite`; el botón de
    WhatsApp tiene `backdropFilter` `none` y el fondo de `--surface-raised`.
  - «con transparencia reducida el vidrio pasa a sólido»: sesión CDP,
    `Emulation.setEmulatedMedia({ features: [{ name: "prefers-reduced-transparency", value: "reduce" }] })` →
    `backdropFilter` `none`.
  - «con movimiento reducido el aro del metal no gira»: `getComputedStyle(primario, "::before").animationName` = `none`.
  - «el anuncio lleva a la app»: el link «Probalo» tiene `href` = `E2E_APP_URL`.
  En `portada.spec.ts`, «un solo botón primario en la portada» pasa a contar en toda la página.
- [ ] **Paso 2:** `npx vitest run tests/unit/fx-lite.test.ts && npx playwright test vidrio` → FALLAN.
- [ ] **Paso 3: hoja de vidrio.** `social-engine-glass.css` con los tokens, las 4 capas, las variantes y los
  estados de las secciones 7.2 a 7.5 del diseño. Metal: `overflow: hidden`; `::before` cuadrado de 300% centrado con
  `conic-gradient(#3b3b3b, #f4f4f2 8%, #4a4a4a 16%, #ff5b2e 30%, #ffb08f 34%, #2b2b2b 46%, #d9dbd6 60%, #3b3b3b 70%, #ff7a52 84%, #3b3b3b)`
  que rota con `transform` en 6 s `linear` infinito; `::after` en `inset: 2px` con el cuerpo. Las salidas
  (`@supports not`, `html.fx-lite`, `prefers-reduced-transparency`, `prefers-contrast: more`,
  `prefers-reduced-motion`) van al final de la hoja.
- [ ] **Paso 4: `fx-lite.ts`.** `isLowEndDevice` compara con las dos constantes (un valor `undefined` no cuenta);
  `fxLiteInitScript` es un IIFE en texto con los mismos umbrales que agrega la clase `fx-lite` a `<html>`.
- [ ] **Paso 5: encabezado.** `SeNav`: logo; a la derecha «Hablar por WhatsApp» (`Button variant="secondary"`,
  `lq lq-pill lq-press`, `target="_blank"`, oculto debajo de 768 px) y el primario
  (`Button variant="primary" class="se-metal lq-press"`, `href={appUrl}`). El texto del primario es `ctaShortLabel`
  y el resto («Social Engine») va visible desde 640 px y como `sr-only` debajo, para que el nombre accesible sea
  siempre `ctaLabel`. `AnnouncementBar`: el link dice `announcementLink` y va a `appUrl`. Los links de navegación
  quedan hasta la Tarea 6.
- [ ] **Paso 6:** `npm test && npx playwright test` → todo en verde.
- [ ] **Paso 7:** commit `feat: vidrio en capas, botón de metal y encabezado al estilo Polaris`.

### Task 6: barra de secciones

**Archivos:**
- Crear: `src/components/social-engine/SectionDock.astro`, `tests/e2e/navegacion.spec.ts`
- Modificar: `src/lib/social-engine-content.ts`, `src/pages/index.astro`, `SeNav.astro` (saca los links),
  `src/scripts/social-engine.ts`, `src/components/Assistant.astro` (posición del botón),
  `src/styles/social-engine.css` (`--se-header-h`, `--se-dock-space`, `scroll-margin-top`),
  `tests/e2e/assistant.spec.ts`

**Interfaces:**
- Consume: `.lq-bar`, `.lq-press` (Tarea 5).
- Produce: `sectionLinks: readonly { href: string; label: string }[]` =
  `#inicio` Inicio · `#producto` Producto · `#como-funciona` Pasos · `#prueba` Prueba · `#preguntas` Preguntas;
  `setupDock(): void` en el script; variables CSS `--se-header-h: 72px` y `--se-dock-space`
  (`calc(62px + 16px + 12px)` debajo de 1280 px, `0px` desde 1280).

- [ ] **Paso 1: tests que fallan** (`navegacion.spec.ts`):
  - A 1440×900, «la barra va a la izquierda y marca la sección visible»: `getByRole("navigation", { name: "Secciones" })`
    visible con `x < 80`; clic en «Pasos» → la URL termina en `#como-funciona`, ese link tiene
    `aria-current="location"` y ningún otro; el `top` del h2 «Cómo funciona» es ≥ al `bottom` del encabezado.
  - A 390×844, «abajo, con etiquetas, sin tapar el pie»: el `bottom` de la barra está entre 744 y 844; se ven las
    cinco etiquetas; tras `window.scrollTo(0, document.body.scrollHeight)` el `bottom` del último link del pie es
    ≤ al `top` de la barra; `scrollWidth - clientWidth` ≤ 0.
  - «el foco de los links de la barra es de 2px con 2px de separación» con `outlineOf`.
  En `assistant.spec.ts`, a 390×844 con `stubAssistant`: el `bottom` del botón «Preguntale a Fidel» es ≤ al `top`
  de la barra menos 8.
- [ ] **Paso 2:** `npx playwright test navegacion assistant` → FALLAN.
- [ ] **Paso 3: implementar.** `SectionDock.astro`: `<nav aria-label="Secciones" class="lq lq-bar">` con un link
  por `sectionLinks` (ícono de `@lucide/astro`: `house`, `layout-grid`, `list-ordered`, `gift`, `circle-help`, y
  la etiqueta). Desde 1280 px: vertical, fija a 14 px del borde izquierdo y centrada en alto; la etiqueta queda
  oculta y aparece con hover o `:focus-visible`. Debajo de 1280 px: fija abajo, a
  `calc(12px + env(safe-area-inset-bottom))`, con etiqueta. El link activo lleva el relleno de vidrio.
  `setupDock()`: un `IntersectionObserver` con `rootMargin: "-45% 0px -50% 0px"` sobre las secciones de
  `sectionLinks`; la que cruza la mitad deja su link con `aria-current="location"`. `body` suma
  `padding-bottom: var(--se-dock-space)`; el botón de Fidel suma `var(--se-dock-space, 0px)` a su `bottom`; las
  secciones con `id` llevan `scroll-margin-top: calc(var(--se-header-h) + 16px)`.
- [ ] **Paso 4:** `npx playwright test` → todo en verde.
- [ ] **Paso 5:** commit `feat: barra de secciones de vidrio que sigue el scroll`.

### Task 7: hero con el verbo que se escribe y el chat de demostración

**Archivos:**
- Crear: `src/lib/typewriter.ts`, `tests/unit/typewriter.test.ts`, `src/components/social-engine/DemoComposer.astro`
- Modificar: `SeHero.astro`, `src/lib/social-engine-content.ts`, `src/scripts/social-engine.ts`,
  `src/styles/social-engine.css` (aurora de 4 manchas, sacar `.se-float` y `.se-rotator`),
  `src/styles/social-engine-motion.css` (sacar `se-word` y `se-lift`), `tests/unit/social-engine-content.test.ts`,
  `tests/e2e/portada.spec.ts`, `tests/e2e/movimiento.spec.ts`, `tests/e2e/vidrio.spec.ts`

**Interfaces:**
- Consume: `scenes`, `SceneKey` (Tarea 4).
- Produce, en `typewriter.ts`:

```ts
export type TypewriterPhase = "typing" | "holding" | "deleting";
export interface TypewriterState { word: number; length: number; phase: TypewriterPhase }
export interface TypewriterTiming { typeMs: number; deleteMs: number; holdMs: number; gapMs: number }
export const HERO_TIMING: TypewriterTiming; // { typeMs: 90, deleteMs: 45, holdMs: 2200, gapMs: 350 }
export const DEMO_TIMING: TypewriterTiming; // { typeMs: 45, deleteMs: 20, holdMs: 1800, gapMs: 300 }
export function initialTypewriterState(words: readonly string[]): TypewriterState; // primera palabra completa, "holding"
export function typewriterStep(state: TypewriterState, words: readonly string[], timing: TypewriterTiming): { state: TypewriterState; delay: number };
export function typewriterText(state: TypewriterState, words: readonly string[]): string;
```

  En el contenido: `heroRest = "lo que funciona en tus redes"`; `heroLead` y `demoQuestions` (sección 8 del
  diseño); `heroQuestions: readonly { label: string; href: string }[]` (los 4 chips, con `href` `#escena-detalle`,
  `#escena-fidel`, `#escena-ideas`, `#escena-programar`); `demoCaption = "Ejemplos de lo que le podés preguntar a tus métricas"`.
  Se borra `heroEyebrow`. En el script: `startTypewriter(el: HTMLElement, words: readonly string[], timing: TypewriterTiming): void`.

- [ ] **Paso 1: tests que fallan.** `typewriter.test.ts` con `words = ["Ab", "Cde"]` y `HERO_TIMING`:
  - «arranca con la primera palabra completa y la borra letra por letra»: inicial `{0, 2, "holding"}`; un paso →
    `{0, 2, "deleting"}` con `delay` 45; otro → `{0, 1, "deleting"}`.
  - «al terminar de borrar pasa a la siguiente con la pausa»: desde `{0, 1, "deleting"}` → `{1, 0, "typing"}` con
    `delay` 350; luego `{1, 1, "typing"}` con `delay` 90.
  - «al completar la palabra la sostiene»: desde `{1, 2, "typing"}` → `{1, 3, "holding"}` con `delay` 2200.
  - «después de la última vuelve a la primera»: desde `{1, 1, "deleting"}` → `{0, 0, "typing"}`.
  - `typewriterText({1, 2, "typing"}, words)` → `"Cd"`.
  `social-engine-content.test.ts`: `heroTitleText` = «Entendé, compará, decidí y mejorá lo que funciona en tus
  redes»; los 4 `heroQuestions.href` apuntan a `#escena-` + una clave de `scenes`.
  `portada.spec.ts` (reemplaza los tests del rotador):
  - «el h1 se anuncia completo y la parte que se escribe está oculta»: `getByRole("heading", { level: 1 })` tiene
    nombre accesible = `heroTitleText`; `.se-type` está dentro de `[aria-hidden="true"]`.
  - «el verbo se borra, se escribe letra por letra y cambia»: `expect.poll` ve en `.se-type-text` un texto más
    corto que «Entendé» y después uno de los otros tres verbos completo (timeout 10 s).
  - «el degradé va en el verbo»: `backgroundImage` de `.se-type-text` contiene `linear-gradient` y tiene `.se-grad`.
  - «los chips llevan a su escena»: los 4 chips del hero son links con los `href` de `heroQuestions`.
  - «el chat de demostración es decorativo»: `.se-demo` tiene `aria-hidden="true"` y no contiene `input`,
    `textarea` ni elementos con foco.
  `movimiento.spec.ts`, con movimiento reducido: `.se-type-text` = «Entendé» a los 3 s, el cursor (`.se-caret`)
  con `display: none`, la aurora con `animationName` `none`. Sin JavaScript: `.se-type-text` = «Entendé» y
  `.se-demo-text` = la primera de `demoQuestions`.
  `vidrio.spec.ts`, «la primera pantalla tiene 8 vidrios o menos»: a 390×844, los elementos con
  `backdropFilter !== "none"` y `getBoundingClientRect().top < innerHeight` son ≤ 8.
- [ ] **Paso 2:** `npm test` y `npx playwright test portada movimiento vidrio` → FALLAN.
- [ ] **Paso 3: `typewriter.ts`** según la interfaz: escribir suma 1 (`typeMs`); al completar pasa a `holding`
  (`holdMs`); `holding` pasa a `deleting` (`deleteMs`); borrar resta 1 (`deleteMs`); al llegar a 0 pasa a la
  palabra siguiente (circular) en `typing` con `gapMs`.
- [ ] **Paso 4: hero.** `SeHero.astro`: aurora (4 `span`), destello, `h1` con `.sr-only` = `heroTitleText` y, en
  `aria-hidden`, la línea del verbo (`.se-type` > `.se-type-text.se-grad` con «Entendé» + `.se-caret`) y la línea
  de `heroRest`; `heroLead`; los chips (`<a class="lq lq-chip lq-press">`); `<DemoComposer />`. Títulos según la
  sección 7.1 del diseño: `h1` y `h2` en Plus Jakarta Sans 800 (`PlusJakartaSans-800.woff2` ya está),
  `letter-spacing: -0.025em`, `line-height` 1.04 en el `h1` y 1.1 en los `h2`. Cursor: 2 px de ancho, `--ignite`,
  titila en 1 s con `steps(1)`. Se van el
  formulario, el botón «Ver cómo funciona», `MockReport` del hero y las tarjetas flotantes. `DemoComposer.astro`:
  `div.se-demo.lq` con `aria-hidden="true"`, ícono, `.se-demo-text` con la primera pregunta, botón de envío
  decorativo de vidrio (no metal: el metal es solo el primario) y `demoCaption` debajo.
- [ ] **Paso 5: script.** `startTypewriter` encadena `setTimeout` con `typewriterStep` y escribe
  `typewriterText` en el elemento; si la sección tiene `is-paused`, reintenta en 500 ms sin avanzar. No arranca con
  movimiento reducido. Se llama para `.se-type-text` (`heroVerbs`, `HERO_TIMING`) y `.se-demo-text`
  (`demoQuestions`, `DEMO_TIMING`).
- [ ] **Paso 6:** `npm test && npx playwright test` → todo en verde. Los chips todavía no tienen destino (las
  escenas llegan en la Tarea 9): el test de los chips solo mira los `href`.
- [ ] **Paso 7:** commit `feat: hero con el verbo que se escribe, chips y chat de demostración`.

### Task 8: redes

**Archivos:**
- Modificar: `src/components/social-engine/Networks.astro`, `src/lib/social-engine-content.ts`,
  `src/styles/social-engine-motion.css` (sacar el carrusel), `tests/unit/social-engine-content.test.ts`,
  `tests/e2e/movimiento.spec.ts`

**Interfaces:** produce `networks = ["Instagram", "TikTok"] as const` y
`networksTitle = "Funciona con tu Instagram y tu TikTok"`.

- [ ] **Paso 1: tests que fallan.** Contenido: `[...networks]` = `["Instagram", "TikTok"]`; el texto de `scenes`,
  `modules`, `howItWorks`, `benefits`, `faqs`, `trial`, `heroLead` y `pageDescription` no contiene `Facebook`; la
  lista prohibida pasa a `/LinkedIn|YouTube|MCP|ChatGPT|Claude|bandeja|automatizacion/i` (TikTok, calendario y
  programar se permiten). `movimiento.spec.ts`: no existe `.se-marquee` y los tests de pausa miran solo `#inicio`.
- [ ] **Paso 2:** `npm test` → FALLA.
- [ ] **Paso 3: implementar.** `Networks.astro`: `networksTitle` y una fila de dos `lq-chip` estáticos (sin
  `lq-press`, no son botones) con un ícono SVG propio decorativo por red. En el contenido, todo lo que dice
  Facebook pasa a TikTok (descripción, bajada, preguntas, `modules` mientras exista). El texto del informe no se
  toca: queda como está.
- [ ] **Paso 4:** `npm test && npx playwright test` → todo en verde.
- [ ] **Paso 5:** commit `feat: Instagram y TikTok, sin carrusel`.

### Task 9: escenas del producto con las capturas

**Archivos:**
- Crear: `src/components/social-engine/SceneCapture.astro`
- Borrar: `src/components/social-engine/mocks/MockConnect.astro`, `MockChat.astro`, `MockIdeas.astro` y sus
  estilos en `src/styles/social-engine-mocks*.css` (quedan `MockWindow` y `MockReport`, para el informe)
- Modificar: `src/components/social-engine/Modules.astro`, `src/lib/social-engine-content.ts` (borra `modules` y
  `ModuleKey`), `src/lib/social-engine-ui.ts` (borra `nextTabIndex`), `src/scripts/social-engine.ts`
  (`setupModules` → `setupScenes`), `tests/unit/social-engine-ui.test.ts`, `tests/unit/social-engine-content.test.ts`,
  `tests/e2e/producto.spec.ts`, `tests/e2e/seo.spec.ts`

**Interfaces:**
- Consume: `scenes`, `SceneKey`, `CAPTURED_SCENES` y los JPG (Tarea 4); `.lq-panel`, `.lq-chip` (Tarea 5); los
  `href` `#escena-<clave>` de `heroQuestions` (Tarea 7).
- Produce: paneles con `id="escena-<clave>"`; links de la lista con `data-scene-link="<clave>"`;
  `setupScenes(): void`; `SceneCapture.astro` con props `{ sceneKey: SceneKey; alt: string }`.

- [ ] **Paso 1: tests que fallan** (`producto.spec.ts`, reemplaza pestañas y flechas):
  - A 1440×900, «la lista queda fija y marca la escena que se ve»: `scrollIntoViewIfNeeded` en `#escena-fidel` →
    su link tiene `aria-current="step"` y ningún otro; la lista sigue visible (su `top` está entre 0 y 300).
  - «las siete escenas están siempre en el DOM, en orden»: los `id` de `[id^="escena-"]` son, en orden,
    `escena-conectar` … `escena-informe`; ninguna `hidden`; no hay `role="tab"`.
  - «las capturas son de la app y se ven nítidas»: para cada clave de `CAPTURED_SCENES`, tras
    `scrollIntoViewIfNeeded`, el `img` de `#escena-<clave>` tiene `alt` igual al de la escena, `width` y `height`
    numéricos y `naturalWidth > 0`; a 1440 su `currentSrc` contiene `escritorio-<clave>` y a 390 contiene
    `celular-<clave>`; el `srcset` de la fuente de celular incluye `860w`.
  - A 390×844, «en el celular cada escena muestra su título, su texto y lo que te ahorrás»: cada panel tiene un
    `h3` visible con el `title` y el texto de `saves`.
  - «el informe sigue con su pantalla de ejemplo»: `#escena-informe .mk-window` tiene `aria-hidden="true"`.
  - Con movimiento reducido, la captura de `#escena-ideas` tiene `transform` `none`.
  - Sin JavaScript, la captura de `#escena-ideas` tiene `opacity` 1 (la aparición solo oculta con `html.js`).
  En `seo.spec.ts`, el test de foco arranca desde el primer link de la lista de escenas en lugar de la pestaña.
  En `social-engine-ui.test.ts` se borra el bloque de `nextTabIndex`.
- [ ] **Paso 2:** `npx playwright test producto seo` → FALLAN.
- [ ] **Paso 3: `SceneCapture.astro`.** Toma los JPG con
  `import.meta.glob<{ default: ImageMetadata }>("../../assets/capturas/*.jpg", { eager: true })`; si falta
  `escritorio-<clave>.jpg` o `celular-<clave>.jpg`, tira un error que nombra el archivo y dice «correr npm run
  capturas». Arma con `getImage` un `<picture>`: `<source media="(min-width: 960px)" type="image/webp">` con la de
  escritorio a 960 y 1600 w (`sizes="(min-width: 1280px) 720px, 60vw"`), `<source type="image/webp">` con la de
  celular a 430 y 860 w (`sizes="calc(100vw - 32px)"`) y el `<img>` de celular (430 w) con `alt`, `width`,
  `height`, `loading="lazy"` y `decoding="async"`. Radio 16 px y borde `--line`; aparición de la sección 7.4.
- [ ] **Paso 4: escenas.** `Modules.astro`: grilla de dos columnas desde 960 px. Izquierda, `position: sticky` con
  `top: calc(var(--se-header-h) + 24px)`: h2, bajada y `<ol>` de links `#escena-<clave>`; el activo lleva la línea
  de degradé, despliega su `text` y su `saves` (en `lq-chip` con ícono de reloj) y esos textos van `aria-hidden`
  porque se repiten en el panel. Derecha: un `<article id="escena-<clave>" class="lq lq-panel">` por escena, de
  `min-height: 70vh` desde 960 px, con `h3`, texto y `saves` (visibles en celular, `sr-only` desde 960 px) y
  `SceneCapture` (o `MockReport` en `informe`, como está hoy). `setupScenes()`: `IntersectionObserver` con
  `rootMargin: "-40% 0px -55% 0px"` sobre los paneles; deja `aria-current="step"` en el link que corresponde.
- [ ] **Paso 5:** `npm run build` (genera los WebP) `&& npm test && npx playwright test` → todo en verde.
- [ ] **Paso 6:** commit `feat: escenas del producto con capturas reales de la app`.

### Task 10: pasos, lo que te ahorrás, prueba, preguntas y cierre

**Archivos:**
- Borrar: `src/components/social-engine/WaitlistForm.astro`
- Modificar: `HowItWorks.astro`, `Benefits.astro`, `Trial.astro`, `ClosingCta.astro`,
  `src/lib/social-engine-content.ts`, `src/scripts/social-engine.ts` (borra `setupWaitlist`, `submitWaitlist`,
  `sendEmail`, `showMessage`), `tests/unit/social-engine-content.test.ts`, `tests/e2e/api.spec.ts`,
  `tests/e2e/movil.spec.ts`, `tests/e2e/movimiento.spec.ts`

**Interfaces:**
- Consume: `appUrl`, `ctaLabel` (Tarea 3).
- Produce: `trialLength = "14 días"`; `benefits` con claves `time`, `order`, `process`; `benefitsTitle`,
  `howItWorks`, `trial`, `faqs` y `closing` con el copy de la sección 8 del diseño.

- [ ] **Paso 1: tests que fallan.** Contenido: `benefits.map((b) => b.key)` = `["time", "order", "process"]`;
  `trial.title` = `` `Probalo ${trialLength} sin costo` ``; `trial.points` contiene
  `` `Prueba gratuita de ${trialLength}` `` y «Todas las funciones incluidas»; la respuesta de «¿Hay prueba
  gratuita?» contiene `trialLength`; ningún texto del contenido dice «solo leemos» ni «solo se leen». `api.spec.ts`:
  se borran los tres tests del formulario y quedan los dos del endpoint. Nuevo, en `api.spec.ts`: «la página ya no
  tiene formularios de lista de espera, y el cierre lleva a la app»: `form[data-waitlist]` cuenta 0; `#lista` tiene
  un link con nombre `ctaLabel` y `href` `E2E_APP_URL`, de clase `ex-btn-secondary` (no primario). `movil.spec.ts`:
  sin el chequeo del formulario, queda el de scroll horizontal. Sin JavaScript se siguen viendo «Cómo funciona» y
  «Probalo 14 días sin costo».
- [ ] **Paso 2:** `npm test && npx playwright test api movil movimiento` → FALLAN.
- [ ] **Paso 3: implementar.** Copy en el contenido. `HowItWorks`: números en Plus Jakarta Sans 800. `Benefits`:
  íconos `clock`, `layers`, `route`. `Trial`: «Probar Social Engine» (`Button variant="secondary"` con
  `lq lq-pill lq-press` y `href={appUrl}`) y «Consultar por WhatsApp» (ghost). `ClosingCta`: conserva `id="lista"`;
  título, bajada y el mismo botón secundario en tamaño `lg`. Borrar el formulario y su código.
- [ ] **Paso 4:** `npm test && npx playwright test` → todo en verde.
- [ ] **Paso 5:** commit `feat: prueba de 14 días y cierre hacia la app; la landing deja de juntar emails`.

### Task 11: SEO, JSON-LD, Fidel y documentación

**Archivos:**
- Modificar: `src/lib/social-engine-content.ts` (`pageDescription`, `announcement`), `src/lib/seo.ts`,
  `src/lib/structured-data.ts`, `src/lib/assistant-config.ts`, `src/lib/assistant-prompt.ts`,
  `tests/unit/seo.test.ts`, `tests/unit/assistant.test.ts` (si mira esos textos), `tests/e2e/seo.spec.ts`,
  `AGENTS.md`, `README.md`

**Interfaces:** consume `trialLength`, `networks`, `ctaLabel`, `scenes`.

- [ ] **Paso 1: tests que fallan.** `seo.test.ts`: en `/llms.txt`, la línea `- [Lista de espera](…/#lista)` pasa a
  `` `- [${ctaLabel}](${site}/#lista)` `` y el texto menciona
  TikTok, no Facebook. JSON-LD: `knowsAbout` = `["Métricas de redes sociales", "Instagram", "TikTok"]`.
  Fidel: `assistantFacts.trial` = `trialLength`; el prompt no contiene «Facebook», dice «Instagram y TikTok» y
  menciona el calendario y programar publicaciones. `seo.spec.ts`: el link de `/llms.txt` usa la nueva etiqueta.
- [ ] **Paso 2:** `npm test` → FALLA.
- [ ] **Paso 3: implementar.** `pageDescription` de la sección 8 del diseño (con `trialLength`). `seo.ts`,
  `structured-data.ts`, `assistant-config.ts` (importa `trialLength`) y `assistant-prompt.ts` (redes, lo que hace
  el producto según `scenes`, «sumarse a la lista de espera desde la app»).
- [ ] **Paso 4: documentación.** `AGENTS.md`: las reglas de la sección 9 del diseño; borrar lo de Papel, el script
  de tema y `theme.ts`; la estructura nueva (`social-engine-glass.css`, `SectionDock`, `DemoComposer`,
  `SceneCapture`, `typewriter.ts`, `app-link.ts`, `fx-lite.ts`, `scripts/capturas/`, e2e por archivo); los
  comandos (`npm run capturas`); las variables `APP_URL` y `FRONTEND_DIR`. `README.md`: estructura y lo mismo.
- [ ] **Paso 5:** `rg -n "Facebook" src tests` → solo el comentario de login de Instagram, si queda alguno.
  `npm run lint && npm test && npm run build && npm run test:e2e` → todo en verde.
- [ ] **Paso 6:** commit `docs: reglas del vidrio, el metal y las capturas; SEO y Fidel con Instagram y TikTok`.

### Task 12: revisión visual, accesibilidad y entrega

**Archivos:** los que salgan de la revisión.

- [ ] **Paso 1: revisión visual.** `npm run build && npm run preview`; abrir `/` a 1440×900, 1280×800, 768×1024 y
  390×844 y compararlo con los bocetos y la galería aprobada. Skills `frontend-design`, `emil-design-eng` y
  `apple-design` para el pulido (tiempos, rebote, encuadre de las capturas, densidad sin huecos en celular).
- [ ] **Paso 2: rendimiento.** Skill `animation-performance`: en el panel de rendimiento de Chrome, el scroll del
  hero y de las escenas sin cuadros perdidos con CPU ×4; el aro del metal compone sin repintar; las capturas pesan
  lo que corresponde (WebP, carga diferida).
- [ ] **Paso 3: accesibilidad.** Skills `accessibility` y `web-interface-guidelines`: contraste del texto sobre
  vidrio y aurora (≥ 4,5:1), foco visible, orden de tabulación (encabezado → hero → escenas → barra), los `alt` de
  las capturas y la página con lector de pantalla.
- [ ] **Paso 4:** arreglar lo que aparezca, con su test cuando sea un comportamiento. Gates completos en verde.
- [ ] **Paso 5:** `superpowers:requesting-code-review` sobre toda la rama; aplicar lo que corresponda.
- [ ] **Paso 6:** `superpowers:finishing-a-development-branch`. Push y PR **solo con el sí de Nahuel**. Nada de
  deploy sin su «sí, deployá».
