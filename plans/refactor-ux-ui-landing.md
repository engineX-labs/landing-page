# Refactor UX/UI de la landing de Social Engine (engine.nlabs.com.ar)

**Estado:** reemplazado el 20/12/2026 por `plans/refactor-ux-ui-landing-diseno.md` (diseño) y
`plans/refactor-ux-ui-landing-plan.md` (plan). Queda como registro de la investigación.

**Qué pidió el dueño:** un plan de refactor UX/UI de la landing, basado en las funciones reales de
Social Engine y en capturas reales de la app. Empezar por la landing. Si algo no está claro, preguntar
antes de asumir.

## 1. Dónde está cada cosa

| Qué | Dónde |
|---|---|
| **Landing en producción** (la que sirve `engine.nlabs.com.ar`) | `~/Escritorio/social-engine/landing-page`, rama `main`, commit `0253fcc` (PR #11, «Social Engine pasa a ser la página principal»). Repo `engineX-labs/landing-page`. |
| Copia vieja, **no usar** | `~/landing-page`: rama `feature/asistente-log-modelo`, 5 archivos con cambios sin commitear. Es anterior al pivote. |
| Contexto del producto | `~/Escritorio/social-engine/social-engine/contexto-social-engine.md` |
| Plan de redes y tablero | `~/Escritorio/social-engine/social-engine/plan-redes-social-engine.md`, `TABLERO.md`, `TAREAS.md` |
| Frontend de la app (de donde salen las capturas reales) | `~/Escritorio/social-engine/frontend-social-engine` (rama `feature/redes-en-perfil`) |
| Backend de la app | `~/Escritorio/social-engine/backend-social-engine` (rama `feature/informe-whatsapp`) |
| Referencia de diseño | `/home/nahuelarroyo05/Escritorio/FaceID-authentication/La-Rustica---Durazno/project-docs/investigacion-vidrio-polaris.md` |

Importante: `engine.nlabs.com.ar/social-engine` devuelve 404. La landing vive en la raíz (`/`).

## 2. Reglas del proyecto (AGENTS.md de la landing)

- Tema Papel (claro) y Carbón (oscuro). Los tokens viven en `src/styles/tokens.css`. Usar tokens, no hex.
- Un solo botón `primary` por vista. Sin sombras, salvo `.se-card`. Vidrio solo sobre superficies que flotan.
- Movimiento: solo `transform` y `opacity`, nada por encima de 300 ms, sin `ease-in`, hover solo con
  `(hover: hover) and (pointer: fine)`. `prefers-reduced-motion` obligatorio.
- Copy en voseo, primera persona del plural, sentence case, sin emojis ni exclamaciones en titulares.
  La marca se escribe «engineX» y el producto «Social Engine».
- Sin precios, cifras de uso ni testimonios hasta tener datos reales. Los números de mockups van marcados como ejemplo.
- No prometer programación, bandeja, automatizaciones, otras redes ni planes que no existan.
- Antes de cerrar algo: `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e`.
- Git: ramas `feature/<slug>`, nada directo en `main`, commits en español estilo convencional.

## 3. Lo que tiene la landing hoy (verificado en producción)

Secciones, en orden: barra de anuncio («beta privada»), hero con rotación de verbos («Entendé, compará,
decidí, mejorá»), chat Fidel flotante, mockup del informe semanal, conexión con las cuentas, chat con
métricas, ideas de la semana, «Cómo funciona» en 4 pasos, beneficios, prueba gratis, lista de espera
(email), footer.

Piezas de código: `src/components/social-engine/` (Hero, Modules, Benefits, HowItWorks, Trial,
WaitlistForm, mocks `MockReport`, `MockChat`, `MockIdeas`, `MockConnect`, `MockWindow`, etc.),
`src/styles/social-engine*.css` (cuatro archivos), `src/scripts/social-engine.ts`,
`src/lib/social-engine-content.ts` (copy compartido con `/llms.txt` y el JSON-LD).

Animaciones actuales: `.se-reveal` y `.se-stagger` al scrollear, aurora, carrusel de redes y tarjetas que
levitan. Las apariciones solo ocultan contenido si hay JS (`html.js`).

## 4. Contradicciones que hay que resolver antes del plan

Estas son preguntas para el dueño, no decisiones tomadas:

1. **Redes:** la landing publicada dice «Instagram y Facebook». El contexto dice «Instagram y TikTok». El
   AGENTS.md dice «Instagram y Facebook». ¿Cuál es el alcance real del MVP?
2. **Prueba gratis:** la landing dice «7 días». El contexto dice «2 semanas». ¿Cuál es?
3. **Capturas reales:** los mockups actuales son componentes dibujados a mano. Para «capturas reales»
   hay que sacarlas de la app (`frontend-social-engine`) con datos ficticios marcados como ejemplo.
   ¿Con qué cuenta de prueba y con qué datos se capturan?
4. **Lista de espera o prueba:** hoy el CTA es «Sumarme a la lista». ¿Se mantiene hasta abrir lugares?

## 5. Referencia de vidrio y fluidez (Polaris)

La auditoría completa de polaris.la está en el documento indicado en la sección 1. Resumen de lo útil:

- **Vidrio en CSS puro, sin librería:** cuatro capas (cuerpo translúcido con `backdrop-filter`, borde de
  lente con `conic-gradient` recortado por máscara, brillo especular en `::after`, sombras internas de
  canto). Tokens separados para claro y oscuro.
- **Presionar y soltar:** 90 a 110 ms al presionar con escala distinta por componente; resorte con rebote
  al soltar (`cubic-bezier(.34, 1.22, .5, 1)`, 420 ms).
- **Carga:** primero una vista estática, luego la página real con fundido de 200 ms; chat y modales
  diferidos con `requestIdleCallback`.
- **Salidas:** fondo sólido si no hay `backdrop-filter`, modo liviano en equipos de 4 GB o menos,
  `prefers-reduced-motion` y `prefers-reduced-transparency`.
- **No copiar:** la identidad de Polaris (aurora verde-azul, metal líquido, Onest). La paleta de engineX
  es Carbón y Papel, con degradé ignite → magenta → violeta.
- **Riesgo:** la refracción SVG (`feDisplacementMap`) solo funciona en Chromium. No depender de ella.

## 6. Preguntas abiertas para el plan

- ¿El refactor incluye solo la landing o también el asistente Fidel y la lista de espera?
- ¿Se mantiene el tema Papel como default? ¿El vidrio va solo en Papel o también en Carbón?
- ¿Qué capturas usar: pantallas reales de la app, o mockups que las imiten?
- ¿Cuál es el objetivo de la página en este momento: juntar lista de espera, o explicar el producto?

## 7. Próximos pasos

1. Responder las preguntas de las secciones 4 y 6.
2. Capturar la app real (frontend y backend en modo de prueba) y guardar las capturas en
   `src/assets/projects/` o en `public/`, siguiendo la convención del AGENTS.md.
3. Escribir el diseño (approaches, decisiones, alcance) y pedir aprobación.
4. Recién después, el plan de implementación en `plans/`.

Nada de esto se implementó. El documento es solo para retomar el trabajo.
