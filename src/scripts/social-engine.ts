// Interacciones de la landing. Sin librerías: IntersectionObserver, scroll con rAF y setTimeout.

import { connectorOffset, currentSection } from "../lib/social-engine-ui";
import {
  DEMO_TIMING,
  HERO_TIMING,
  initialTypewriterState,
  type TypewriterTiming,
  typewriterStep,
  typewriterText,
} from "../lib/typewriter";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Aparición al scrollear: arranca antes de que el bloque entre, para no dejar huecos en blanco. */
function setupReveal() {
  const targets = document.querySelectorAll<HTMLElement>(".se-reveal, .se-stagger");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    for (const el of targets) el.classList.add("in");
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px 25% 0px" },
  );
  for (const el of targets) observer.observe(el);
}

/** Pausa las animaciones infinitas (aurora y la máquina de escribir del hero) mientras no se ven. */
function setupPause() {
  if (!("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) entry.target.classList.toggle("is-paused", !entry.isIntersecting);
  });
  for (const el of document.querySelectorAll("[data-pausable]")) observer.observe(el);
}

/**
 * Escribe, sostiene y borra las palabras en `el`, letra por letra. Mientras su sección está fuera de
 * pantalla (`is-paused`) espera sin avanzar. Con movimiento reducido no arranca: queda la primera.
 */
function startTypewriter(el: HTMLElement, words: readonly string[], timing: TypewriterTiming) {
  if (reducedMotion || words.length === 0) return;
  const section = el.closest("[data-pausable]");
  let state = initialTypewriterState(words);
  const tick = () => {
    if (section?.classList.contains("is-paused")) {
      window.setTimeout(tick, 500);
      return;
    }
    const step = typewriterStep(state, words, timing);
    state = step.state;
    el.textContent = typewriterText(state, words);
    el.parentElement?.setAttribute("data-phase", state.phase);
    window.setTimeout(tick, step.delay);
  };
  window.setTimeout(tick, timing.holdMs);
}

/** Las palabras vienen del HTML (`data-words`): así este script no carga el copy de la página. */
function wordsOf(el: HTMLElement): string[] {
  try {
    const words: unknown = JSON.parse(el.dataset.words ?? "[]");
    return Array.isArray(words) ? words.filter((w): w is string => typeof w === "string") : [];
  } catch (error) {
    console.error("[social-engine] data-words inválido en", el, error);
    return [];
  }
}

function setupTypewriters() {
  const verb = document.querySelector<HTMLElement>(".se-type-text");
  const demo = document.querySelector<HTMLElement>(".se-demo-text");
  if (verb) startTypewriter(verb, wordsOf(verb), HERO_TIMING);
  if (demo) startTypewriter(demo, wordsOf(demo), DEMO_TIMING);
}

/** La línea de degradé se dibuja a medida que se baja de la portada a los módulos. */
function setupConnector() {
  const el = document.querySelector<HTMLElement>("[data-connector]");
  if (!el) return;
  onScrollFrame(() => {
    const { top, height } = el.getBoundingClientRect();
    const offset = connectorOffset({ top, height, viewport: window.innerHeight, reducedMotion });
    el.style.setProperty("--offset", offset.toFixed(3));
  });
}

/**
 * Escenas del producto: la lista fija marca (aria-current="step") la escena que pasa por el centro de
 * la pantalla, y cada captura aparece al entrar. Sin IntersectionObserver o con movimiento reducido,
 * las capturas se muestran de una.
 */
function setupScenes() {
  const links = [...document.querySelectorAll<HTMLAnchorElement>("[data-scene-link]")];
  const panels = document.querySelectorAll<HTMLElement>('[id^="escena-"]');
  const captures = document.querySelectorAll<HTMLElement>(".se-capture");
  const showAll = () => {
    for (const capture of captures) capture.classList.add("in");
  };
  if (!("IntersectionObserver" in window)) return showAll();

  const mark = (key: string) => {
    for (const link of links) {
      if (link.dataset.sceneLink === key) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
    }
  };
  const active = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) mark(entry.target.id.replace("escena-", ""));
      }
    },
    { rootMargin: "-40% 0px -55% 0px" },
  );
  for (const panel of panels) active.observe(panel);

  if (reducedMotion) return showAll();
  const reveal = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in");
        reveal.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px" },
  );
  for (const capture of captures) reveal.observe(capture);
}

/**
 * Barra de secciones: marca la última sección que ya pasó la mitad de la pantalla. Se calcula por
 * posición en cada cuadro de scroll, así acierta al entrar por un link a la mitad o después de un salto.
 */
function setupDock() {
  const links = [...document.querySelectorAll<HTMLAnchorElement>("[data-dock-link]")];
  const sections = links.map((link) => document.getElementById(link.hash.slice(1)));
  let marked = -2;
  onScrollFrame(() => {
    const tops = sections.map((s) => s?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY);
    const index = Math.max(0, currentSection(tops, window.innerHeight / 2));
    if (index === marked) return;
    marked = index;
    links.forEach((link, i) => {
      if (i === index) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  });
}

/** Encabezado: el fundido de fondo aparece cuando hay contenido pasando por debajo. */
function setupHeader() {
  const header = document.querySelector<HTMLElement>(".se-nav-wrap");
  if (!header) return;
  onScrollFrame(() => header.toggleAttribute("data-scrolled", window.scrollY > 8));
}

/** Corre `fn` una vez al empezar y una vez por cuadro mientras se scrollea o cambia el tamaño. */
function onScrollFrame(fn: () => void) {
  let frame = 0;
  const schedule = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      fn();
    });
  };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  fn();
}

setupReveal();
setupHeader();
setupDock();
setupPause();
setupTypewriters();
setupConnector();
setupScenes();
