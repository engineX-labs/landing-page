// Interacciones de la landing. Sin librerías: IntersectionObserver, scroll con rAF y fetch.

import { demoQuestions, heroVerbs } from "../lib/social-engine-content";
import { connectorOffset } from "../lib/social-engine-ui";
import {
  DEMO_TIMING,
  HERO_TIMING,
  initialTypewriterState,
  type TypewriterTiming,
  typewriterStep,
  typewriterText,
} from "../lib/typewriter";
import { validateWaitlistEmail, type WaitlistResponseBody } from "../lib/waitlist";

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

function setupTypewriters() {
  const verb = document.querySelector<HTMLElement>(".se-type-text");
  const demo = document.querySelector<HTMLElement>(".se-demo-text");
  if (verb) startTypewriter(verb, heroVerbs, HERO_TIMING);
  if (demo) startTypewriter(demo, demoQuestions, DEMO_TIMING);
}

/** La línea de degradé se dibuja a medida que se baja de la portada a los módulos. */
function setupConnector() {
  const el = document.querySelector<HTMLElement>("[data-connector]");
  if (!el) return;
  let frame = 0;
  const update = () => {
    frame = 0;
    const { top, height } = el.getBoundingClientRect();
    const offset = connectorOffset({ top, height, viewport: window.innerHeight, reducedMotion });
    el.style.setProperty("--offset", offset.toFixed(3));
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  update();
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

function showMessage(form: HTMLFormElement, state: "ok" | "error", text: string) {
  const shown = form.querySelector<HTMLElement>(state === "ok" ? "[data-ok]" : "[data-error]");
  const other = form.querySelector<HTMLElement>(state === "ok" ? "[data-error]" : "[data-ok]");
  if (!shown || !other) return;
  other.hidden = true;
  other.textContent = "";
  shown.textContent = text;
  shown.hidden = false;
}

async function sendEmail(form: HTMLFormElement): Promise<WaitlistResponseBody> {
  const data = new FormData(form);
  try {
    const response = await fetch(form.action, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: data.get("email"),
        company: data.get("company"),
        source: form.dataset.waitlist,
      }),
    });
    return (await response.json()) as WaitlistResponseBody;
  } catch (error) {
    console.error("[waitlist] no se pudo enviar el email", error);
    return { ok: false, error: "No pudimos enviar tu email. Probá de nuevo en un rato." };
  }
}

async function submitWaitlist(form: HTMLFormElement) {
  const box = form.querySelector<HTMLElement>(".se-form");
  const input = form.querySelector<HTMLInputElement>('input[name="email"]');
  const button = form.querySelector<HTMLButtonElement>("[data-submit]");
  if (!input || !button) return;

  const error = validateWaitlistEmail(input.value);
  box?.toggleAttribute("data-invalid", Boolean(error));
  input.setAttribute("aria-invalid", String(Boolean(error)));
  if (error) {
    showMessage(form, "error", error);
    input.focus();
    return;
  }

  button.disabled = true;
  button.setAttribute("aria-busy", "true");
  const result = await sendEmail(form);
  button.disabled = false;
  button.removeAttribute("aria-busy");

  if (result.ok) {
    form.reset();
    showMessage(form, "ok", "Listo, te anotamos. Te escribimos cuando abramos lugares.");
    return;
  }
  const text = result.errors?.email ?? result.error ?? "No pudimos guardar tu email.";
  box?.setAttribute("data-invalid", "");
  showMessage(form, "error", text);
}

function setupWaitlist() {
  for (const form of document.querySelectorAll<HTMLFormElement>("[data-waitlist]")) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      void submitWaitlist(form);
    });
  }
}

/** Barra de secciones: marca la sección que cruza la mitad de la pantalla. */
function setupDock() {
  if (!("IntersectionObserver" in window)) return;
  const links = new Map<string, HTMLElement>();
  for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-dock-link]")) {
    links.set(link.hash.slice(1), link);
  }
  const mark = (id: string) => {
    for (const [key, link] of links) {
      if (key === id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  };
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) if (entry.isIntersecting) mark(entry.target.id);
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  for (const id of links.keys()) {
    const section = document.getElementById(id);
    if (section) observer.observe(section);
  }
}

setupReveal();
setupDock();
setupPause();
setupTypewriters();
setupConnector();
setupScenes();
setupWaitlist();
