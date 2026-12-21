# Diseño: refactor UX/UI de la landing de Social Engine

**Fecha:** 20/12/2026 (versión 2, con las respuestas de Nahuel del mismo día). **Estado:** para aprobar.
**Plan de implementación:** `plans/refactor-ux-ui-landing-plan.md`.
**Bocetos aprobados:** hero, escena de producto y celular, con el estilo de polaris.la y la marca de engineX
(archivo de trabajo `bocetos-landing.html`, fuera del repo). **Galería de capturas reales aprobada:** las seis
escenas de la sección 6.

## 1. Para qué

Que quien llega a `engine.nlabs.com.ar` entienda en un vistazo, scrolleando, qué gana con Social Engine:
**tiempo** (no descifra métricas: Fidel le responde y el informe llega solo), **orden** (Instagram y TikTok en un
solo calendario) y **un proceso claro** (ver qué funcionó, preguntar, programar lo que sigue). Después toca
«Probar Social Engine» y sigue en la app.

La landing **no entrega el producto**: muestra un vistazo con **capturas reales de la app**. La profundidad queda
para la app, que se trabaja después.

## 2. Qué decidió Nahuel

- **Estilo completo de Polaris**: estructura, botones de vidrio, botón de metal, barra lateral de secciones,
  presionar y soltar con resorte.
- **Marca de engineX**: naranja ignite con negro, las auroras propias, el logo, el voseo.
- **Solo Carbón y Plus Jakarta Sans.** Se va el tema Papel y su botón: la página es siempre oscura, como las
  capturas. Nada de Archivo.
- **El botón de probar lleva a la app**: `https://socialengine.nlabs.com.ar`. La lista de espera vive en la app
  (Clerk): la landing deja de juntar emails.
- **Prueba de 14 días con todas las funciones**, programar y publicar incluidos.
- **Muestra al scrollear con capturas reales**, en este orden: conectar redes, calendario, Fidel, detalle de una
  publicación, ideas, programar. El **informe semanal queda como está hoy** (texto y pantalla de ejemplo, sin
  captura).
- **TikTok sin marca «beta».**
- **El verbo del título se escribe letra por letra con un cursor que titila**, como en Polaris.
- **El chat de ejemplo del hero se queda**, como demostración, no como chat real.
- **Solo la landing.** La app, después.

## 3. Objetivos, no objetivos y anti-objetivos

**Objetivos**
1. El valor se entiende sin leer todo: título, bajada y las escenas del producto alcanzan.
2. Sentirse como Polaris: vidrio en capas, respuesta inmediata al tocar, rebote al soltar, escenas que cambian al
   scrollear.
3. Seguir siendo engineX: Carbón, degradé ignite → magenta → violeta, verbos que cambian, voseo.
4. Funcionar igual de bien en iPhone (la mayoría del tráfico llega desde redes) que en escritorio.
5. Que lo que se ve sea la app de verdad, y que las capturas se puedan volver a sacar con un comando cuando la app
   cambie.

**No objetivos**
- Cambiar la app, Fidel por dentro (solo sus datos y la posición del botón) o el endpoint `/api/waitlist`
  (deja de usarse desde la página, pero se conserva hasta pasar los emails a Clerk).
- Captura del informe semanal (todavía no existe en la app).
- Refracción SVG (`feDisplacementMap`): solo anda en Chromium.
- Librerías de animación: todo en CSS, `IntersectionObserver` y `setTimeout`.
- Indicador de pestañas con Anchor Positioning. Carga en dos tiempos de la página.

**Anti-objetivos** (aunque funcione, sería un fracaso)
- Que se confunda con Polaris: ni su aurora verde azulada, ni su logo, ni su copy.
- Que en un celular modesto el scroll se trabe por el vidrio.
- Que alguien con lector de pantalla escuche el título letra por letra, o que alguien con movimiento reducido vea
  el cursor titilar.
- Que el botón «Probar» lleve a un link roto.
- Capturas borrosas en un iPhone (por eso se sacan a 2x) o pantallas dibujadas a mano que parezcan la app.
- Prometer lo que el producto no tiene: precios, cifras, testimonios, otras redes.

## 4. Restricciones

- Las del `AGENTS.md` de la landing, salvo las que este diseño cambia a propósito (sección 9).
- Astro 7, **sin dependencias nuevas**. Las capturas se optimizan con `astro:assets` (usa `sharp`, que ya viene en
  el `package-lock.json` como dependencia opcional de Astro). Las capturas se sacan con el Playwright que ya está.
- Ningún archivo pasa de 300 líneas ni ninguna función de 50 (regla global). `social-engine.css` ya tiene 300: lo
  nuevo va en archivos aparte, y sacar Papel le libera lugar.
- Antes de cerrar: `npm run lint`, `npm test`, `npm run build` y `npm run test:e2e`.
- Rama `feature/refactor-ux-ui-landing`. Commits en español, estilo convencional.

## 5. Enfoques considerados

1. **Evolucionar la landing actual** (elegido). Se reescriben las secciones y el CSS sobre los mismos componentes
   Astro, el mismo `social-engine-content.ts` y los mismos tests. Conserva SEO, `/llms.txt`, el JSON-LD,
   accesibilidad y Fidel, que ya funcionan.
2. **Página nueva desde cero.** Más libertad, pero hay que rehacer lo que ya anda y verificarlo otra vez.
   Se descarta porque el pedido es «sin perder la esencia».
3. **Usar la librería Motion para los resortes.** Daría resortes interrumpibles, pero suma una dependencia para un
   efecto que en CSS (`cubic-bezier(.34, 1.22, .5, 1)`) se ve igual en botones. Se descarta.

Para las capturas: **(a) script reproducible** (elegido) que levanta la app con sus datos de ejemplo y saca las
fotos a 2x; **(b) capturas a mano**, que se descartan porque se desactualizan con cada cambio de la app y salen a 1x.

## 6. La página, sección por sección

Orden: barra de anuncio · encabezado · hero · redes · línea conectora · producto (escenas) · cómo funciona ·
lo que te ahorrás · prueba · preguntas · cierre · pie · Fidel · barra de secciones.

| Sección | Cómo queda |
|---|---|
| Barra de anuncio | «Social Engine está en beta privada». El link dice «Probalo» y va a la app. |
| Encabezado (fijo) | Logo a la izquierda. A la derecha: «Hablar por WhatsApp» (vidrio, desde 768 px) y **«Probar Social Engine»** (metal; «Probar» en celular). Sin botón de tema. Los links de navegación pasan a la barra de secciones. |
| Barra de secciones | Desde 1280 px, vertical, a la izquierda, solo íconos (la etiqueta aparece al pasar el mouse o con foco). Debajo de 1280 px, abajo, fija, con ícono y etiqueta. Inicio, Producto, Pasos, Prueba, Preguntas. La sección visible queda marcada (`aria-current="location"`). |
| Hero | Destello ignite, **h1 en dos líneas**: el verbo que se escribe (con degradé y cursor) y «lo que funciona en tus redes». Bajada de valor. Cuatro chips de vidrio con preguntas: cada uno lleva a su escena. Chat de demostración: cuadro de vidrio que escribe preguntas de ejemplo, con la leyenda «Ejemplos de lo que le podés preguntar a tus métricas». Aurora más intensa. Sin formulario. |
| Redes | Fila estática «Funciona con tu Instagram y tu TikTok» con las dos redes (se va el carrusel infinito). |
| Línea conectora | Igual. |
| Producto | **Siete escenas** (tabla de abajo). En escritorio (desde 960 px) a la izquierda queda fijo el título y la lista de escenas, con la activa marcada por la línea naranja y su texto y su «Te ahorrás…» desplegados; a la derecha pasa un panel de vidrio por escena con su **captura de escritorio**. En celular, cada escena va apilada: título, texto, «Te ahorrás…» y su **captura de celular**. Sin pestañas. |
| Cómo funciona | Los 4 pasos (copy en la sección 8), con números en Plus Jakarta Sans 800. Tarjetas sólidas (no vidrio). |
| Lo que te ahorrás | Tiempo, orden, proceso (copy en la sección 8). |
| Prueba | «Probar Social Engine» (secundario de vidrio) y «Consultar por WhatsApp». |
| Preguntas | Con el copy corregido. |
| Cierre | Mantiene `id="lista"` (lo usan Fidel y `/llms.txt`). Título «Probá Social Engine», bajada, botón secundario de vidrio grande. Sin formulario. |
| Fidel | Igual por dentro. En pantallas con la barra abajo, su botón sube para no taparse. |

Un solo botón `primary` en toda la página: el de metal del encabezado. Como el encabezado es fijo, siempre se ve.

### 6.1 Las escenas del producto

Todas las capturas salen de la app real con sus datos de ejemplo (la marca «Casa Álamo» con su etiqueta «Demo»,
que deja claro que los números son de ejemplo), en Carbón, a 2x. Escritorio: 1280 × 800. Celular: 430 × 932.

| # | Clave | Título | Captura de escritorio | Captura de celular |
|---|---|---|---|---|
| 1 | `conectar` | Conectás Instagram y TikTok y nos contás de tu negocio | Paso «Conectá tus redes», recortado a la columna central (640 × 800) | Paso «Conectá tus redes» |
| 2 | `calendario` | Tu mes en un solo calendario | Calendario del mes con Fidel abierto al costado | Un día con una idea de Fidel y una programada |
| 3 | `fidel` | Le preguntás a Fidel y te responde con tus números | Respuesta a «¿Qué publiqué mejor este mes?», con la publicación citada | Respuesta a «¿A qué hora me conviene publicar?» |
| 4 | `detalle` | Cada publicación, comparada con tu mediana | Detalle del reel citado, con el análisis de Fidel | El mismo detalle |
| 5 | `ideas` | Ideas para la semana, con el copy listo | Una idea de Fidel abierta, con su copy propuesto | La misma idea |
| 6 | `programar` | Programás o publicás desde el mismo lugar | «Nueva publicación»: Instagram, carrusel, tres imágenes, texto y fecha | Lo mismo |
| 7 | `informe` | Informe semanal | Sin captura: la pantalla de ejemplo de hoy (`MockReport`) | Igual |

## 7. Sistema visual

### 7.1 Tema y tipografía
- **Solo Carbón**: los tokens de `tokens.css`. Se borran el tema Papel (`html[data-theme="light"]`), el botón, el
  script que fija el tema antes de pintar y su lógica. `color-scheme: dark` en todo.
- **Plus Jakarta Sans en todo.** Títulos (`h1`, `h2`, números de los pasos) en 800, con `letter-spacing` −0,025em
  y `line-height` 1,04 en el h1 y 1,1 en los h2.

### 7.2 Vidrio (`.lq`), en cuatro capas
1. Cuerpo: `linear-gradient(158deg, relleno-arriba, relleno-abajo)` + `backdrop-filter: blur() saturate()` +
   `isolation: isolate`.
2. Sombras internas: `inset 0 1px 0 rim`, `inset 0 -1px 0 rebote`, `inset 0 0 0 1px aro` + sombra exterior.
3. `::before`: borde de lente con `conic-gradient(from 200deg, …)` recortado a 1,5 px con máscara.
4. `::after`: brillo `radial-gradient(115% 78% at 24% -12%, brillo, transparent 48%)`; +0,18 de opacidad al
   pasar el mouse.

| Token | Valor |
|---|---|
| `--lq-blur` / `--lq-sat` | 18px / 160% |
| Relleno arriba / abajo | blanco 7% / 2% |
| Relleno al pasar | blanco 12% / 4% |
| Rim / rebote / aro / lente | blanco 28% / 6% / 10% / 45% |
| Brillo / opacidad | blanco 50% / .5 |
| Sombra | `0 18px 40px -14px` negro 60% + `0 4px 12px -4px` negro 45% |

Variantes: `lq-pill` (44 px de alto, padding 0 20px), `lq-icon` (44 px redondo), `lq-chip` (40 px),
`lq-panel` (radio 28 px, blur 24 px), `lq-bar` (barra de secciones, blur 22 px, saturación 170%).

**Dónde va:** botones del encabezado, barra de secciones, chips y chat de demostración del hero, paneles de las
escenas, botones secundarios de prueba y cierre. **Dónde no:** tarjetas de pasos y beneficios, texto largo, sobre
otro vidrio (nunca vidrio sobre vidrio). La captura dentro del panel es una imagen opaca con radio 16 px y borde
`--line`: no es vidrio.

### 7.3 Botón de metal (`.se-metal`, solo el primario)
Cuerpo `linear-gradient(#272727, #050505)`, texto Papel, sombra interna de luz arriba. Aro de 2 px: un cuadrado
con `conic-gradient` gris, Papel e ignite que **gira con `transform: rotate`** detrás del cuerpo (solo compone, no
repinta); el cuerpo lo tapa menos 2 px. Vuelta en 6 s.

### 7.4 Movimiento
| Qué | Valor |
|---|---|
| Presionar | 100 ms `ease-out`. Escala: vidrio .955, ícono .93, chip .97, metal .96, píldora `scale(.985, .94)` |
| Soltar | 420 ms `cubic-bezier(.34, 1.22, .5, 1)` (rebote leve) |
| Pasar el mouse | relleno más claro y brillo +.18, 240 ms; solo con `(hover: hover) and (pointer: fine)` |
| Verbo del título | escribe 90 ms por letra, queda 2200 ms, borra 45 ms por letra, pausa 350 ms |
| Chat de demostración | escribe 45 ms por letra, queda 1800 ms, borra 20 ms por letra, pausa 300 ms |
| Cursor | 2 px ignite, titila 1 s con `steps(1)` |
| Aurora | 4 manchas ignite, magenta, naranja claro y violeta; derivan en 18 a 34 s; pausada fuera de pantalla |
| Captura al entrar su escena | `opacity` 0 → 1 y `translateY(12px)` → 0 en 300 ms `ease-out` |
| Apariciones al scrollear | las de hoy (`.se-reveal`, `.se-stagger`) |

Solo `transform` y `opacity` (más color de fondo en el vidrio al pasar el mouse). Nunca `ease-in`.

### 7.5 Salidas
- `prefers-reduced-motion: reduce`: sin escalas al presionar, sin resorte, sin aurora en movimiento, aro del metal
  quieto, verbo fijo «Entendé» sin cursor, chat de demostración con la primera pregunta fija, capturas sin
  desplazamiento.
- `prefers-reduced-transparency: reduce`, `html.fx-lite` y `@supports not (backdrop-filter: blur(1px))`: el vidrio
  pasa a fondo sólido (`--surface-raised`) con borde `--line`.
- `prefers-contrast: more`: fondo sólido y borde `--line-strong`.
- `html.fx-lite` se activa en el `<head>` si `navigator.deviceMemory <= 4` o `navigator.hardwareConcurrency <= 2`.
  Safari no informa `deviceMemory`, así que en iPhone el vidrio queda: por eso se limitan las capas.
- Sin JavaScript: todo el contenido se ve, el verbo es «Entendé», el chat muestra la primera pregunta y todas las
  capturas están visibles.
- Tope de rendimiento: como mucho 8 elementos con `backdrop-filter` en la primera pantalla.

### 7.6 Capturas
- Archivos en `src/assets/capturas/` (`escritorio-<clave>.jpg` y `celular-<clave>.jpg`, JPEG calidad 90, a 2x).
- Se sirven con `<picture>`: desde 960 px la de escritorio, debajo la de celular, en WebP con `srcset` (escritorio
  960 y 1600 px de ancho; celular 430 y 860), `width`/`height` reales para que no salte el layout, `loading="lazy"`
  y `decoding="async"`.
- Cada captura lleva un `alt` que describe lo que muestra (no es decorativa: es el producto).
- Se regeneran con `npm run capturas`, que necesita el repo del front al lado (`FRONTEND_DIR`, por defecto
  `../frontend-social-engine`). Clerk se reemplaza por un stub que solo usa ese script: el repo del front no se toca.

### 7.7 Accesibilidad
- El `h1` conserva su texto completo en `.sr-only`; la parte que se escribe es `aria-hidden`.
- El chat de demostración es decorativo (`aria-hidden`), no recibe foco y no es un campo de texto.
- Chips, links de la barra y botones: foco de 2 px sólido con 2 px de separación.
- Las secciones llevan `scroll-margin-top` para que el encabezado fijo no tape el título al saltar.
- Texto sobre vidrio y sobre la aurora: tinta (no gris), porque el gris no llega a 4,5:1 en todos los puntos.

## 8. Copy (propuesta, todo en `social-engine-content.ts`)

- **Redes:** Instagram y TikTok en todo el sitio, Fidel incluido. Facebook solo es el login de Instagram: no se nombra.
- **Descripción de la página:** «Social Engine es la herramienta de engineX que lee las métricas de tu Instagram y
  tu TikTok, te dice qué funciona y te deja programar lo que sigue. Prueba gratuita de 14 días.»
- **Anuncio:** «Social Engine está en beta privada» · link «Probalo».
- **h1:** «Entendé · Compará · Decidí · Mejorá» + «lo que funciona en tus redes». Para lectores: «Entendé, compará,
  decidí y mejorá lo que funciona en tus redes».
- **Bajada:** «Conectás Instagram y TikTok y en un solo lugar ves qué funcionó, le preguntás a Fidel qué repetir y
  programás lo que sigue. Sin descifrar métricas.»
- **Chips:** «Qué funcionó este mes» → detalle · «Mejor hora para publicar» → Fidel · «Ideas para esta semana» →
  ideas · «Programar en Instagram y TikTok» → programar.
- **Chat de demostración:** «¿Qué día me conviene publicar?», «¿Qué reel funcionó mejor este mes?», «¿Me va mejor
  en Instagram o en TikTok?».
- **Escenas** (título · texto · te ahorrás):
  1. Conectás Instagram y TikTok y nos contás de tu negocio · «Conectás una red con la autorización oficial (la
     otra, cuando quieras) y respondés unas preguntas cortas sobre tu negocio. Con eso Fidel sabe a quién le
     hablás.» · «Te ahorrás configurar herramientas».
  2. Tu mes en un solo calendario · «Lo que publicaste, lo que programaste y las ideas de Fidel, de Instagram y
     TikTok, en el mismo calendario.» · «Te ahorrás tener cada cosa en otro lado».
  3. Le preguntás a Fidel y te responde con tus números · «Preguntás con tus palabras. Fidel contesta con los datos
     de tus cuentas y te lleva a la publicación que cita.» · «Te ahorrás horas descifrando métricas».
  4. Cada publicación, comparada con tu mediana · «Alcance, interacciones, en qué puesto quedó en el mes y la
     lectura de Fidel sobre por qué anduvo.» · «Te ahorrás adivinar qué funcionó».
  5. Ideas para la semana, con el copy listo · «Fidel propone día, hora, formato e idea de portada, con un copy
     que copiás o le pedís de nuevo.» · «Te ahorrás la hoja en blanco».
  6. Programás o publicás desde el mismo lugar · «Subís las fotos o el video, elegís Instagram o TikTok y lo dejás
     programado o lo publicás en el momento.» · «Te ahorrás saltar de una app a otra».
  7. Informe semanal · el texto de hoy, sin cambios: «Una vez por semana te llegan tus 3 mejores publicaciones, la
     que peor funcionó y una recomendación concreta. Por correo o por WhatsApp.» · «Te ahorrás entrar a cada red a
     comparar números».
- **Cómo funciona:** «Conectá tus cuentas» · «Autorizás tu Instagram y tu TikTok con la conexión oficial de cada
  red.» — «Contanos de tu negocio» · «Unas preguntas cortas para que Fidel sepa a quién le hablás.» —
  «Preguntale a Fidel» · «Ves qué funcionó y le preguntás lo que no entendés.» — «Programá la semana» · «Usás las
  ideas de Fidel y dejás todo programado en el calendario.»
- **Lo que te ahorrás:** título «Lo que te ahorrás cada semana». Tiempo: «No entrás a cada red a comparar números:
  Fidel te responde con tus datos y el informe te llega solo.» Orden: «Instagram y TikTok en un mismo calendario:
  lo publicado, lo programado y las ideas.» Proceso: «Ves qué funcionó, preguntás lo que no entendés y programás
  lo que sigue.»
- **Botón:** «Probar Social Engine» («Probar» en celular). Va a `https://socialengine.nlabs.com.ar`, en la misma
  pestaña.
- **Prueba gratis:** una sola constante, `trialLength = "14 días"`, usada por la sección, las preguntas, la
  descripción y Fidel.
- **Prueba (sección):** título «Probalo 14 días sin costo». Texto: «Entrás a la app y te anotás. Cuando abramos
  lugares tenés 14 días con todas las funciones. Todavía no definimos el precio: cuando esté, lo publicamos acá.»
  Puntos: «Prueba gratuita de 14 días», «Todas las funciones incluidas», «Precio en pesos, a definir».
- **Cierre:** «Probá Social Engine» / «Entrás a la app, te anotás y te avisamos cuando abramos lugares.»
- **Preguntas:**
  - ¿Qué es Social Engine? → «Es la herramienta de engineX que lee las métricas de tu Instagram y tu TikTok y te
    dice qué funciona y qué repetir. Incluye un calendario con lo publicado y lo programado, a Fidel para
    preguntarle a tus métricas, ideas de posteo con el copy listo y un informe semanal.»
  - ¿Con qué redes funciona? → «Por ahora con Instagram y TikTok. No hay fecha confirmada para otras redes.»
  - ¿Cuándo abre? → «Estamos en beta privada. Tocá «Probar Social Engine», anotate desde la app y te escribimos
    apenas haya lugar.»
  - ¿Hay prueba gratuita? → «Sí, de 14 días y con todas las funciones. Cuando abramos lugares te avisamos por email
    cómo empezar.»
  - ¿Cuánto cuesta? → igual que hoy.
  - ¿Publica por mí? → «Solo lo que vos programás o publicás desde el calendario. Fidel propone ideas y copys, pero
    no publica nada por su cuenta.»
  - ¿Es seguro conectar mi Instagram? → «La conexión usa la autorización oficial de cada red. Solo se publica lo que
    vos programás o publicás desde la app, y no respondemos mensajes en tu nombre.»
  - ¿Sirve para agencias? → igual que hoy.

## 9. Cambios a las reglas del `AGENTS.md`

- Tema: solo Carbón. Se borran Papel, el botón de tema y `theme.ts`.
- Tipografía: Plus Jakarta Sans en todo.
- Vidrio: en toda superficie que flota sobre color (encabezado, barra de secciones, chips, chat de demostración,
  paneles de las escenas y botones secundarios). Nunca vidrio sobre vidrio.
- Sombras: también en el vidrio (son parte del material).
- Movimiento: presionar en 100 ms; soltar con resorte de 420 ms (única excepción a «nada por encima de 300 ms»).
- Botón primario: metal, uno solo, en el encabezado.
- Alcance del copy: Instagram y TikTok; calendario, Fidel, ideas, programar y publicar, informe semanal; prueba de
  `trialLength` con todas las funciones.
- Pantallas del producto: capturas reales de la app en `src/assets/capturas/`, regeneradas con `npm run capturas`.
  Nada de pantallas dibujadas a mano, salvo la del informe hasta que exista.
- CTA: va a la app (`APP_URL`, por defecto `https://socialengine.nlabs.com.ar`); la landing no junta emails.

## 10. Lo que queda a criterio de quien implementa

Íconos exactos (de `@lucide/astro`), espaciados finos dentro de la escala de 4 px, la composición de la captura
dentro del panel (encuadre, sombra), los textos `alt` de cada captura y las respuestas de ejemplo que el script
completa en el cuestionario, siempre coherentes con una marca de ropa (los datos de ejemplo de la app lo son).

## 11. Decisiones que tomé yo (para revisar)

1. **El informe va como escena 7**, al final de la muestra, con su texto y su pantalla de hoy: cierra el ciclo
   («y cada semana te llega el informe») sin cambiar el orden de las seis que aprobaste.
2. **La escena 1 no muestra el cuestionario**: en escritorio el onboarding es una columna angosta y dos capturas
   de onboarding seguidas aburren. El texto lo menciona.
3. **`APP_URL` queda como variable** con `https://socialengine.nlabs.com.ar` por defecto (como `WHATSAPP_NUMBER`),
   para poder probar con otra URL sin tocar código. Si alguien la carga mal, el build avisa y usa la de por defecto.
4. **Se saca el respaldo por WhatsApp del botón** («Probar» siempre va a la app): con una URL fija ya no hace falta.
5. **«Solo leemos las métricas» deja de decirse** (en la escena de conexión, en «Cómo funciona» y en la pregunta de
   seguridad), porque con programar y publicar ya no es cierto.
