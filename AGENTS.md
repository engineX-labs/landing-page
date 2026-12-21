# engineX · landing page

Landing de Social Engine, el producto de engineX, en `/` (única página). Astro 7 prerenderizado; las
únicas rutas server son `POST /api/waitlist` y `/api/assistant` (Fidel). Se deploya en Vercel
(`@astrojs/vercel` cuando `VERCEL=1`) y en local corre con `@astrojs/node` (dev, preview, e2e). El
diseño sale del sistema de diseño de engineX (`docs/engineX-sistema-de-diseno.pdf` y el artifact del
sistema), en el tema Carbón, con el estilo de polaris.la (vidrio, metal, barra de secciones) y los
colores de engineX.

La landing es un vistazo con scroll: muestra la app con capturas reales y el botón «Probar Social
Engine» lleva a la app (`APP_URL`), donde está la lista de espera. La landing no junta emails.

El detalle de cómo correrla, configurar el dominio, la estructura y el contenido está en
`README.md`. Esta es la guía corta.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo en `http://localhost:4321`. |
| `npm run build` | `astro check` (tipos) + `astro build` en `dist/`. |
| `npm run preview` | Sirve el build con Node (`dist/server/entry.mjs`) y el `.env`. Usa `HOST`, `PORT`, `WHATSAPP_NUMBER`, `WAITLIST_DIR`. |
| `npm run lint` | Biome: lint y formato, sin escribir. |
| `npm run format` | Biome con `--write`. |
| `npm test` | Vitest: lógica pura, lista de espera, Fidel, SEO, capturas y máquina de escribir (`tests/unit`). |
| `npm run test:e2e` | Playwright contra el build de producción (`tests/e2e`, un archivo por tema). Usa el Google Chrome instalado (`channel: "chrome"`). |
| `npm run capturas` | Regenera las capturas de la app en `src/assets/capturas/` desde el repo del front (`FRONTEND_DIR`). |

Antes de dar algo por terminado: `npm run lint`, `npm test`, `npm run build` y `npm run test:e2e`.

Requiere Node 22.12 o superior.

## Variables de entorno

Ver `.env.example`. Se leen con `process.env` (en Astro 7 `import.meta.env` queda fijo en el build);
`astro.config.mjs` carga el `.env` en `dev` y `build`.

- `SITE_URL`: dominio público. **Se configura en `site.config.mjs`** (o con esta variable, que tiene
  prioridad). Sin dominio no se genera `/sitemap.xml` ni hay URLs absolutas; mal formado, el build
  falla.
- `APP_URL`: URL de la app, destino de «Probar Social Engine». Por defecto
  `https://socialengine.nlabs.com.ar/`. Solo `https` (o `http` a localhost); si no es válida, el build
  avisa y usa la de por defecto (`src/lib/app-link.ts`).
- `WHATSAPP_NUMBER`: número de engineX sin `+` ni espacios. Por defecto `5493548545450`. Se usa al
  hacer el build (links de WhatsApp de la página y de Fidel, que es estática).
- `GEMINI_API_KEY`: key de Gemini para Fidel (solo servidor, nunca `PUBLIC_`). Sin ella el widget no
  aparece; en Vercel además hace falta Redis. `GEMINI_MODEL` (por defecto `gemini-2.5-flash-lite`) y
  `ASSISTANT_DAILY_LIMIT` (por defecto 300 mensajes por día en total) son opcionales, igual que los
  ajustes finos: `GEMINI_API_BASE`, `GEMINI_TIMEOUT_MS`, `GEMINI_TEMPERATURE`,
  `ASSISTANT_MAX_OUTPUT_TOKENS`, `ASSISTANT_RATE_LIMIT_MESSAGES` y `ASSISTANT_RATE_LIMIT_WINDOW`
  (defaults y validación en `src/lib/assistant-settings.ts` y `env-values.ts`; un valor inválido
  vuelve al default). Toda variable nueva que lea el código tiene que figurar en `.env.example` y en
  la tabla del README: `tests/unit/env-docs.test.ts` lo verifica.
- `KV_REST_API_URL` / `KV_REST_API_TOKEN` (o `UPSTASH_REDIS_REST_*`): Upstash Redis. Los usan Fidel
  (límites) y `POST /api/waitlist`, que sigue existiendo aunque la página ya no tenga formulario.
- `WAITLIST_DIR`: sin Redis, carpeta donde `POST /api/waitlist` guarda un `.json` por email. Por
  defecto `data/waitlist` (ignorada por git).
- `FRONTEND_DIR`: solo para `npm run capturas`. Repo del front de Social Engine; por defecto
  `../frontend-social-engine`.

## Estructura

- `src/styles/tokens.css`: tokens del sistema (colores semánticos, espaciado, radios, curvas,
  duraciones, fuentes). Única fuente de valores; Tailwind los expone como utilidades
  (`bg-surface`, `text-ink-muted`, `rounded-xl`, `ease-out`…). La paleta por defecto de Tailwind
  está deshabilitada.
- `src/styles/global.css`: escala tipográfica (`.display-xl` … `.code`, con la escala móvil) y las
  clases `ex-*` portadas de `components/bundle.css` del sistema.
- `src/styles/social-engine*.css`: la landing. `social-engine.css` (base, encabezado, secciones),
  `-hero.css` (aurora, verbo que se escribe, chips, chat de demostración), `-scenes.css` (escenas del
  producto), `-glass.css` (vidrio `.lq` y metal `.se-metal`), `-motion.css` (apariciones y la regla de
  movimiento reducido, al final) y `-mocks*.css` (la pantalla de ejemplo del informe).
- `src/components/`: `Logo`, `Button`, `Arrow` (componentes del sistema, mismas props que su
  `index.d.ts`), `Faq`, `Assistant` y `social-engine/`: las secciones (`SeNav`, `SeHero`,
  `DemoComposer`, `Networks`, `Modules` con las escenas, `SceneCapture`, `HowItWorks`, `Benefits`,
  `Trial`, `ClosingCta`, `SeFooter`, `SectionDock`) y `mocks/` (`MockWindow` y `MockReport`, para el
  informe).
- `src/components/logo-paths.ts`: paths oficiales del logo. No redibujar.
- `src/lib/social-engine-content.ts`: todo el copy (compartido con `/llms.txt`, el JSON-LD y Fidel),
  incluidas las escenas (`scenes`) y `trialLength`.
- `src/lib/typewriter.ts`: la máquina de escribir del hero (pura). `src/lib/app-link.ts`: validación de
  `APP_URL`. `src/lib/fx-lite.ts`: detección de equipos modestos (script del `<head>` que pone
  `html.fx-lite`). `src/lib/social-engine-ui.ts`: cálculo de la línea conectora.
- `src/scripts/social-engine.ts`: interacciones (apariciones, barra de secciones, pausa fuera de
  pantalla, máquina de escribir, línea conectora, escenas). No importa el copy: las palabras que se
  escriben vienen del HTML (`data-words`), así el JS no carga el texto de la página.
- `src/assets/capturas/`: capturas reales de la app (`escritorio-<clave>.jpg` y `celular-<clave>.jpg`),
  generadas por `scripts/capturas/` (con `playwright.capturas.config.ts`). El stub de Clerk de
  `scripts/capturas/app/` solo lo usa ese script; el repo del front no se toca.
- `src/lib/contact.ts`: normalización y links del número de WhatsApp (puro).
  `src/lib/contact-server.ts`: lectura del request con límite, respuesta JSON y límite por IP.
  `src/lib/contact-store.ts`: almacenamiento (`FileContactStore`, `RedisContactStore`) y límite por IP.
  `src/lib/waitlist.ts` y `waitlist-server.ts`: el endpoint de la lista de espera.
- `src/lib/seo.ts` y `src/lib/structured-data.ts`: `robots.txt`, `sitemap.xml`, `llms.txt` y JSON-LD
  (funciones puras, testeadas). `src/routes/sitemap.xml.ts` se registra solo con dominio.
- `src/components/Assistant.astro` + `src/pages/api/assistant.ts` + `src/lib/assistant*.ts`: Fidel, el
  asistente de IA (Gemini por REST, sin SDK). `assistant.ts` valida y tiene lo que usa el widget
  (puro, compartido con el cliente; no importa el copy), `assistant-prompt.ts` arma las instrucciones
  desde el documento de contexto de Fidel (productos, voz, reglas de derivación) y
  `assistant-config.ts` guarda sus datos (horario, prueba = `trialLength`, precio vacío = "no
  confirmado"); Fidel escribe `[[whatsapp]]` o `[[lista]]` y el widget arma el link (nunca URLs),
  `assistant-limits.ts` tiene el límite por IP y el tope diario global, `assistant-server.ts` orquesta
  y llama a Gemini. Es un chat flotante, `secondary` (no suma un `primary`), que renderiza con
  `textContent`. Habla solo de Social Engine (ante otros temas deriva a WhatsApp). No da precios ni
  cifras de uso.
- `tests/e2e/`: un archivo por tema (`portada`, `vidrio`, `navegacion`, `producto`, `movimiento`,
  `movil`, `tema`, `seo`, `api`, `assistant`); `helpers.ts` con lo compartido.
- `public/brand/`: los 11 logos oficiales. `public/fonts/`: Plus Jakarta Sans y JetBrains Mono.

## Convenciones del sistema de diseño

**Solo Carbón** (los tokens de `tokens.css`), `color-scheme: dark`. No hay tema claro ni botón de
tema. Los componentes usan siempre tokens semánticos (`var(--surface)`, `var(--ink)`…), nunca hex,
salvo las paradas del degradé de la marca.

- Tipografía: Plus Jakarta Sans en todo. `h1` y `h2` en 800, `letter-spacing` −0,025em, `line-height`
  1,04 en el `h1` y 1,1 en los `h2`. Un solo `h1`.
- Un solo botón `primary` en toda la página: el de **metal** (`.se-metal`) del encabezado fijo. El resto
  son secundarios de vidrio o `ghost`. Botones en píldora.
- **Vidrio** (`.lq` y sus variantes `lq-pill`, `lq-icon`, `lq-chip`, `lq-panel`, `lq-bar`) en toda
  superficie que flota sobre algo: encabezado, barra de secciones, chips, chat de demostración, paneles
  de las escenas y botones secundarios. Nunca vidrio sobre vidrio. Sobre Carbón liso va `lq-flat`
  (el mismo material sin `backdrop-filter`: ahí el desenfoque no se ve y cuesta). Como mucho 8
  elementos con `backdrop-filter` en la primera pantalla. Las sombras del vidrio son parte del
  material; las tarjetas de pasos y beneficios van sólidas, con borde `line` y sin sombra.
- Salidas del vidrio: `html.fx-lite` (equipos modestos), `prefers-reduced-transparency` y sin soporte
  de `backdrop-filter` → fondo sólido `--surface-raised` con borde `--line`; `prefers-contrast: more` →
  sólido con `--line-strong`.
- Foco: 2px sólido `focus-ring` con 2px de separación en todo lo clickeable.
- Movimiento: solo `transform` y `opacity` (más el fondo del vidrio al pasar el mouse), nunca
  `ease-in`, hover solo con `(hover: hover) and (pointer: fine)`. Presionar en 100 ms; soltar con
  resorte de 420 ms (única excepción a «nada por encima de 300 ms»). Bucles lentos (aurora, aro del
  metal, máquina de escribir) pausados fuera de pantalla y quietos con `prefers-reduced-motion` (el
  verbo queda en «Entendé» y el chat en su primera pregunta, sin cursor). Las apariciones solo ocultan
  contenido con `html.js`: sin JavaScript todo se ve.
- Degradé ignite → magenta → violeta: en el verbo que se escribe, bordes de la caja de cierre, línea
  conectora y la línea de la escena activa. En texto se usa `--se-gradient-text` (≥ 4,5:1 sobre
  Carbón) y va en el elemento del texto, nunca en un contenedor.
- Sobre la aurora y sobre vidrio el texto va en tinta (`--ink`), no en gris.
- Logo: flecha ignite y texto en tinta.
- Pantallas del producto: capturas reales de la app en `src/assets/capturas/`, regeneradas con
  `npm run capturas`, con `alt` que describe lo que muestran. Nada de pantallas dibujadas a mano, salvo
  la del informe hasta que exista.
- CTA: va a la app (`APP_URL`), en la misma pestaña; la landing no junta emails. La sección de cierre
  conserva `id="lista"` (la usan Fidel y `/llms.txt`).
- Copy: voseo, primera persona del plural, sentence case, sin emojis ni exclamaciones en
  titulares. La marca se escribe siempre "engineX". Sin precios ni cifras de uso hasta tener datos
  reales.
- Alcance del copy: Instagram y TikTok (Facebook solo es el login de Instagram: no se nombra);
  calendario, Fidel, detalle de cada publicación, ideas con el copy listo, programar y publicar, informe
  semanal; prueba de `trialLength` con todas las funciones. No prometer bandeja, automatizaciones,
  otras redes ni planes hasta que existan.

## Git

Ramas `feature/<slug>`; nada directo en `main`. Commits en español, estilo convencional
(`feat:`, `fix:`, `docs:`, `test:`, `chore:`). Los planes viven en `plans/`.
