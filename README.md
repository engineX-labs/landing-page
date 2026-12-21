# engineX · landing page

Landing de **Social Engine**, el producto de **engineX**: lee las métricas de tu Instagram y tu TikTok, te dice qué funciona y te deja programar lo que sigue. Es la única página del sitio (`/`).

Es un vistazo con scroll: hero con el verbo que se escribe, redes, siete escenas con **capturas reales de la app**, cómo funciona, lo que te ahorrás, prueba gratuita de 14 días, preguntas frecuentes y cierre, más Fidel, el asistente de IA. El botón **«Probar Social Engine»** lleva a la app (`APP_URL`), donde está la lista de espera: la landing no junta emails. Es solo oscura (tema **Carbón**) y tiene el estilo de polaris.la (vidrio, botón de metal, barra de secciones) con los colores de engineX. Está hecha con **Astro 7** (todo prerenderizado salvo los endpoints de la lista de espera y de Fidel; se deploya en **Vercel** y localmente corre con Node), **Tailwind CSS 4** sobre los tokens del sistema de diseño y un script chico sin librerías.

## Requisitos

- **Node 22.12 o superior** (`node -v`).
- **Google Chrome** instalado, solo para los tests e2e: Playwright usa el Chrome del sistema en lugar de descargar navegadores.

## Correrla

```bash
npm install
cp .env.example .env
npm run dev
```

Queda en <http://localhost:4321>.

Para probar el build de producción:

```bash
npm run build
npm run preview
```

`npm run preview` levanta el servidor Node del build (`dist/server/entry.mjs`) con las variables de `.env`. Por defecto escucha en `localhost:4321`; se cambia con `HOST` y `PORT`, por ejemplo `HOST=0.0.0.0 PORT=8080 npm run preview`.

## Configurar el dominio

El dominio se configura en **un solo lugar**: [`site.config.mjs`](site.config.mjs).

1. Abrí `site.config.mjs` y completá `DEFAULT_SITE_URL` con el dominio público, con `https://` y **sin barra final**:

   ```js
   export const DEFAULT_SITE_URL = "https://enginex.com.ar";
   ```

   Alternativa: dejarlo vacío y pasar `SITE_URL` en el build (en `.env` o en el entorno del deploy). La variable tiene prioridad sobre el archivo.

2. Volvé a compilar con `npm run build`. Si el valor está mal formado (sin `https`, con barra final, con ruta o con puerto), el build falla y dice qué corregir.

3. Comprobá el resultado con `npm run preview`:
   - <http://localhost:4321/sitemap.xml> lista `https://<tu-dominio>/`.
   - <http://localhost:4321/robots.txt> termina con `Sitemap: https://<tu-dominio>/sitemap.xml`.
   - El HTML de la página tiene `canonical`, `og:url` y `og:image` con el dominio.

**Qué cambia con el dominio:** se genera `/sitemap.xml`, `robots.txt` publica la línea `Sitemap:`, y el canonical, `og:url`, `og:image`, el JSON-LD y los links de `/llms.txt` pasan a URLs absolutas.

**Sin dominio** el sitio compila igual, para desarrollo, pero el build avisa `Falta SITE_URL` y no genera `sitemap.xml`. No hay un dominio de ejemplo por defecto a propósito: si se publicara, los buscadores indexarían URLs falsas.

## Variables de entorno

Todas están en [`.env.example`](.env.example).

| Variable | Cuándo se usa | Para qué | Por defecto |
| --- | --- | --- | --- |
| `SITE_URL` | Build | Dominio público (ver arriba). | vacío, o `DEFAULT_SITE_URL` |
| `WHATSAPP_NUMBER` | Build | Número de engineX sin `+` ni espacios. Arma los links de WhatsApp de la página y de Fidel. | `5493548545450` |
| `APP_URL` | Build | URL pública de la app (https). Destino del botón «Probar Social Engine». Si no es válida, el build avisa y usa la de por defecto. | `https://socialengine.nlabs.com.ar` |
| `GEMINI_API_KEY` | Runtime (solo servidor) | Key de Gemini para Fidel, el asistente de IA. Sin ella el widget no aparece. En Vercel además hace falta Redis: sin Redis el asistente se apaga. | — |
| `GEMINI_MODEL` | Runtime | Modelo de Gemini que usa Fidel. | `gemini-2.5-flash-lite` |
| `ASSISTANT_DAILY_LIMIT` | Runtime | Tope de mensajes por día en total (contador en Redis; en memoria si no hay Redis fuera de Vercel). Es el techo del gasto. | `300` |
| `GEMINI_API_BASE` | Runtime | URL base de la API de Gemini. Solo `https` (o `http` hacia localhost, para tests); si no, se ignora. | `https://generativelanguage.googleapis.com/v1beta` |
| `GEMINI_TIMEOUT_MS` | Runtime | Espera máxima de la respuesta de Gemini, en ms (1000 a 60000). | `15000` |
| `GEMINI_TEMPERATURE` | Runtime | Temperatura de las respuestas (0 a 2). | `0.4` |
| `ASSISTANT_MAX_OUTPUT_TOKENS` | Runtime | Tope de tokens de cada respuesta de Fidel (50 a 2000). Afecta el gasto. | `400` |
| `ASSISTANT_RATE_LIMIT_MESSAGES` | Runtime | Mensajes por IP en la ventana (1 a 1000). Solo se aplica en Vercel con Redis. | `12` |
| `ASSISTANT_RATE_LIMIT_WINDOW` | Runtime | Ventana del límite por IP: número y unidad (`ms`, `s`, `m`, `h`, `d`). | `10 m` |
| `WAITLIST_DIR` | Runtime | Carpeta donde se guarda un `.json` por email de la lista de espera cuando no hay Redis (con Redis van a la lista `waitlist`). Necesita disco persistente. | `data/waitlist` |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Runtime (y aviso en build) | Upstash Redis: guarda los emails de la lista de espera y, en Vercel, limita los envíos a 5 por IP cada 10 minutos. En Vercel los carga la integración. También se aceptan `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN`. | vacío |
| `VERCEL` | Build y runtime | La define Vercel. Elige el adapter de Vercel y evita guardar en disco. No se configura a mano. | vacío |
| `HOST`, `PORT` | Runtime | Dónde escucha el servidor Node. | `localhost`, `4321` |
| `FRONTEND_DIR` | Solo `npm run capturas` | Carpeta del repo del front de Social Engine, de donde salen las capturas de las escenas del producto. | `../frontend-social-engine` |

En `dev` y `build` el `.env` se carga desde `astro.config.mjs`; `npm run preview` lo pasa con `--env-file-if-exists`. Lo que ya está definido en el entorno tiene prioridad sobre el `.env`.

## Tests y verificación

```bash
npm run lint
npm test
npm run build
npm run test:e2e
```

Ese es el orden para validar antes de abrir un PR; los cuatro tienen que pasar.

- **`npm run lint`**: Biome, lint y formato sin escribir. `npm run format` aplica los arreglos.
- **`npm test`**: Vitest, en `tests/unit/`.
  - `contact.test.ts`: número de WhatsApp (normalización, formato y links).
  - `contact-store.test.ts`: guardado en archivos y en Redis (con un Redis simulado) e IP del cliente.
  - `waitlist.test.ts`: validación, endpoint, elección del almacenamiento y límite de envíos por IP (solo en Vercel).
  - `seo.test.ts`: validación de `SITE_URL`, `robots.txt` con y sin dominio, `sitemap.xml`, JSON-LD sin datos inventados y `llms.txt`.
  - `social-engine-content.test.ts`: el copy (alcance, redes, prueba de 14 días, chips del hero hacia sus escenas).
  - `capturas.test.ts`: las 12 capturas existen, son JPEG y cada escena tiene su `alt`.
  - `typewriter.test.ts`, `app-link.test.ts`, `fx-lite.test.ts`: la máquina de escribir, la validación de `APP_URL` y la detección de equipos modestos.
  - `assistant.test.ts`: Fidel (validación, límites, servidor y prompt).
- **`npm run build`**: chequeo de tipos (`astro check`) y build.
- **`npm run test:e2e`**: Playwright en `tests/e2e/`. Compila y levanta el **build de producción** con un dominio y un número de prueba (ver `playwright.config.ts`) y comprueba:
  - `portada`: el `h1` completo para lectores, el verbo que se escribe, los chips y el chat de demostración; un solo botón primario; que el JS no cargue el copy.
  - `vidrio`: el metal lleva a la app en la misma pestaña, el vidrio pasa a sólido en equipos modestos y con transparencia reducida, y como mucho 8 vidrios en la primera pantalla.
  - `navegacion`: la barra de secciones (a la izquierda en escritorio, abajo en el celular, sin tapar el pie ni a Fidel).
  - `producto`: las siete escenas, la lista fija que marca la que se ve y las capturas nítidas en escritorio y celular.
  - `tema`: solo Carbón, contraste del texto con degradé y el logo.
  - `movimiento` y `movil`: movimiento reducido, la página sin JavaScript y el celular sin scroll horizontal.
  - `api`: el endpoint de la lista de espera (la página ya no tiene formularios y el cierre lleva a la app).
  - `robots.txt`, `sitemap.xml`, `llms.txt`, las URLs absolutas y el JSON-LD.
  - Que `/social-engine`, la demo y `/api/contact` ya no existan.
  - Fidel (con el endpoint simulado).

## Capturas de la app

Las escenas del producto muestran capturas reales de la app, guardadas en `src/assets/capturas/`
(`escritorio-<clave>.jpg` y `celular-<clave>.jpg`, JPEG a 2x). Cuando la app cambia, se regeneran con:

```bash
FRONTEND_DIR=../frontend-social-engine npm run capturas
```

El script (`scripts/capturas/`, con `playwright.capturas.config.ts`) levanta dos copias del front con sus
datos de ejemplo (MSW, sin backend): una con la cuenta completa y otra en el paso «Conectá tus redes».
Clerk se reemplaza por un stub que vive solo en `scripts/capturas/app/`, así que no hace falta ninguna
clave y el repo del front no se toca. Completa el cuestionario del negocio con respuestas de una marca de
ropa (como los datos de ejemplo), recorre el calendario, Fidel, el detalle de una publicación, una idea y
«Nueva publicación», y guarda las 12 capturas. Necesita el front con sus dependencias instaladas
(`npm ci` en esa carpeta) y conviene correrlo con la rama del front que está en producción. Después,
mirá las imágenes antes de commitearlas.

## Cómo está pensada

- **El sistema de diseño manda.** Todo sale de "engineX — Sistema de diseño, versión 2": el PDF está en [`docs/`](docs/engineX-sistema-de-diseno.pdf) y su fuente viva es el artifact del sistema. Los tokens, los logos oficiales, las fuentes y los componentes (`Logo`, `Button`, `Arrow`) están portados de ahí con los mismos valores y props.
- **Solo Carbón, con vidrio y metal.** Un solo tema oscuro (los tokens de `tokens.css`). Las superficies que flotan son de vidrio (`.lq`, en cuatro capas, en `social-engine-glass.css`): encabezado, barra de secciones, chips, chat de demostración, paneles y botones secundarios; el único botón primario es el de metal del encabezado, con un aro que gira. En equipos modestos (`html.fx-lite`), con transparencia reducida o sin soporte de `backdrop-filter`, el vidrio pasa a sólido.
- **Movimiento que confirma.** Solo `transform` y `opacity`; todo se pausa fuera de pantalla y queda quieto con `prefers-reduced-motion`. El verbo del título se escribe y se borra letra por letra, el chat de demostración escribe preguntas de ejemplo, las capturas aparecen al entrar y la lista de escenas marca la que se ve. Presionar es corto y soltar tiene un resorte leve. Todo es CSS más un script chico sin librerías (`src/scripts/social-engine.ts`); sin JavaScript el contenido se ve igual.
- **Alcance.** Instagram y TikTok; calendario, Fidel, detalle de cada publicación, ideas con el copy listo, programar y publicar, informe semanal. Prueba gratuita de 14 días con todas las funciones (`trialLength`). Las escenas usan capturas reales de la app con sus datos de ejemplo; el informe, que todavía no existe en la app, usa una pantalla de ejemplo en HTML. No muestra precios. `POST /api/waitlist` sigue existiendo, pero la página ya no tiene formulario.
- **Fidel, el asistente de IA.** Un chat flotante (`src/components/Assistant.astro`) que llama a `POST /api/assistant`, que a su vez llama a Gemini. La key vive solo en el servidor y se verifica que no aparezca en `dist/`. El widget solo se muestra si `GET /api/assistant` dice que está habilitado (hay key y límites). Defensas, en este orden: forma y tamaño del pedido, honeypot, 12 mensajes cada 10 minutos por IP (solo en Vercel con Redis), tope global de 300 mensajes por día (Redis), 500 caracteres por mensaje, 6 turnos de historial y 400 tokens de salida. Si se agota algún límite o Gemini falla, el widget deriva a WhatsApp. El límite de gasto en Google se configura aparte, en la cuenta. Habla solo de Social Engine: ante pedidos a medida u otros temas deriva a WhatsApp. El prompt sale de `assistant-prompt.ts` y `assistant-config.ts` (la prueba es la misma `trialLength` de la página).
- **Estática con dos rutas server.** La página es HTML liviano generado en el build. Solo `POST /api/waitlist` y `/api/assistant` corren en el servidor (en Vercel, como función): validan, limitan por IP y guardan (Upstash Redis en Vercel, archivos en local).
- **SEO y GEO.** `robots.txt` permite todo menos `/api/`, también a los crawlers de IA (búsqueda y entrenamiento). El sitemap (solo `/`), el canonical, Open Graph, el JSON-LD (`Organization`, `WebSite`, `SoftwareApplication` y `FAQPage`) y `llms.txt` salen del dominio configurado.
- **Voz.** Voseo, primera persona del plural, sentence case, sin emojis ni signos de exclamación en titulares. La marca se escribe siempre "engineX".

## Estructura

```
.
├── site.config.mjs          # ← dominio del sitio (único lugar)
├── astro.config.mjs         # Astro: adapter (Vercel o Node), Tailwind, carga del .env, sitemap
├── docs/                    # PDF del sistema de diseño
├── plans/                   # planes aprobados de cada feature
├── public/
│   ├── brand/               # los 11 logos oficiales (favicon, app icon, mono…)
│   └── fonts/               # Plus Jakarta Sans y JetBrains Mono (woff2)
├── src/
│   ├── components/
│   │   ├── Logo, Button, Arrow          # componentes del sistema (Logo con degradé opcional)
│   │   ├── Faq.astro, Assistant.astro   # preguntas frecuentes y Fidel
│   │   ├── logo-paths.ts                # paths oficiales del logo (no redibujar)
│   │   └── social-engine/               # secciones (hero, escenas, barra de secciones…) y el mock del informe
│   ├── assets/capturas/     # capturas reales de la app (npm run capturas)
│   ├── layouts/Base.astro   # <head>: meta, Open Graph, JSON-LD, fuentes
│   ├── lib/
│   │   ├── social-engine-content.ts # copy de la página (también alimenta llms.txt y JSON-LD)
│   │   ├── social-engine-ui.ts      # cálculo de la línea conectora
│   │   ├── typewriter.ts            # máquina de escribir del hero (pura)
│   │   ├── app-link.ts              # validación de APP_URL
│   │   ├── fx-lite.ts               # equipos modestos: vidrio sólido (script del <head>)
│   │   ├── assistant*.ts            # Fidel: validación, prompt, límites, ajustes y servidor
│   │   ├── waitlist*.ts             # lista de espera: validación y endpoint
│   │   ├── contact.ts               # número de WhatsApp: normalización y links
│   │   ├── contact-server.ts        # lectura del request con límite, JSON y límite por IP
│   │   ├── contact-store.ts         # dónde se guardan los emails (archivos o Redis) y límite por IP
│   │   ├── seo.ts                   # robots.txt, sitemap.xml, llms.txt
│   │   ├── structured-data.ts       # JSON-LD
│   │   └── site.ts                  # número de WhatsApp, URL de la app y color del tema
│   ├── pages/
│   │   ├── index.astro      # la landing de Social Engine
│   │   ├── api/waitlist.ts  # POST /api/waitlist
│   │   ├── api/assistant.ts # GET (¿habilitado?) y POST (chat) de Fidel
│   │   ├── robots.txt.ts
│   │   └── llms.txt.ts
│   ├── routes/sitemap.xml.ts# se registra solo si hay dominio
│   ├── scripts/social-engine.ts # interacciones: apariciones, barra, máquina de escribir, escenas
│   └── styles/
│       ├── tokens.css       # tokens del sistema, Carbón (única fuente de valores)
│       ├── global.css       # escala tipográfica y clases ex-* del sistema
│       └── social-engine*.css # base, hero, escenas, vidrio y metal, movimiento y el mock del informe
├── scripts/capturas/        # npm run capturas: levanta el front y saca las capturas
└── tests/
    ├── unit/                # Vitest
    └── e2e/                 # Playwright, un archivo por tema
```

## Editar contenido

- **Copy de la página** (título, escenas, pasos, lo que te ahorrás, prueba, preguntas): `src/lib/social-engine-content.ts`, que también alimenta `/llms.txt`, el JSON-LD y Fidel. La duración de la prueba es `trialLength`.
- **Capturas de las escenas:** `npm run capturas` (ver arriba).
- **Datos de Fidel** (horario, prueba, precio): `src/lib/assistant-config.ts`. Con el precio vacío, Fidel responde "no confirmado".
- **Colores, espaciado, radios y movimiento:** `src/styles/tokens.css`. El vidrio y el metal, en `src/styles/social-engine-glass.css`.

## Deploy en Vercel

El build elige solo el adapter: en Vercel (que define `VERCEL=1`) usa `@astrojs/vercel`; en cualquier otro lado, Node. La página, `robots.txt`, `sitemap.xml` y `llms.txt` se sirven como estáticos y `/api/waitlist` y `/api/assistant` corren como funciones.

1. **Importar el repo** en Vercel (Add New → Project → `engineX-labs/landing-page`):
   - **Root Directory**: `./` (la raíz, **no** `src`).
   - **Application Preset**: **Astro**. Build Command y Output Directory se detectan solos.
2. **Conectar Upstash Redis**: en el proyecto, Storage → Marketplace → **Upstash for Redis** → crear la base (el plan gratuito alcanza) y conectarla al proyecto. Eso carga `KV_REST_API_URL` y `KV_REST_API_TOKEN`.
3. **Variables de entorno** (Settings → Environment Variables), para Production y Preview:
   - `SITE_URL`: el dominio con `https://` y sin barra final. Mientras no haya dominio propio, la URL `https://<proyecto>.vercel.app`.
   - `WHATSAPP_NUMBER`: `5493548545450`.
   - `APP_URL` (opcional): la URL de la app, si no es `https://socialengine.nlabs.com.ar`.
4. **Deploy**. Si en el log del build aparece `Build en Vercel sin Upstash Redis`, falta el paso 2: el sitio funciona, pero Fidel queda apagado y `POST /api/waitlist` responde que no pudo guardar.
5. **Probar**: abrir la página, tocar «Probar Social Engine» (tiene que abrir la app) y, si Fidel está habilitado, hacerle una pregunta.
6. **Dominio propio**: agregarlo en Settings → Domains, actualizar `SITE_URL` y volver a deployar.

Si algo llama a `POST /api/waitlist`, los emails van a la lista `waitlist` de Redis, uno por elemento, como JSON con `email`, `source` y `receivedAt`. La página ya no lo usa: la lista de espera vive en la app.

### Servidor propio (alternativa)

También corre en cualquier servidor con **Node 22.12+**: `npm run build` y `node dist/server/entry.mjs` (o `npm run preview`), con `HOST`, `PORT`, `SITE_URL` y `WHATSAPP_NUMBER`. Sin Redis guarda los emails en `WAITLIST_DIR`, que necesita **disco persistente**. Con las variables de Redis guarda en Redis, pero sin límite de envíos: fuera de Vercel la IP del cliente se puede falsificar.
