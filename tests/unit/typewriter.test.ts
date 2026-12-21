import { describe, expect, it } from "vitest";
import {
  DEMO_TIMING,
  HERO_TIMING,
  initialTypewriterState,
  typewriterStep,
  typewriterText,
} from "../../src/lib/typewriter";

const words = ["Ab", "Cde"] as const;

describe("máquina de escribir", () => {
  it("los tiempos son los del diseño", () => {
    expect(HERO_TIMING).toEqual({ typeMs: 90, deleteMs: 45, holdMs: 2200, gapMs: 350 });
    expect(DEMO_TIMING).toEqual({ typeMs: 45, deleteMs: 20, holdMs: 1800, gapMs: 300 });
  });

  it("arranca con la primera palabra completa y la borra letra por letra", () => {
    const start = initialTypewriterState(words);
    expect(start).toEqual({ word: 0, length: 2, phase: "holding" });

    const first = typewriterStep(start, words, HERO_TIMING);
    expect(first).toEqual({ state: { word: 0, length: 2, phase: "deleting" }, delay: 45 });

    const second = typewriterStep(first.state, words, HERO_TIMING);
    expect(second.state).toEqual({ word: 0, length: 1, phase: "deleting" });
  });

  it("al terminar de borrar pasa a la siguiente con la pausa", () => {
    const gap = typewriterStep({ word: 0, length: 1, phase: "deleting" }, words, HERO_TIMING);
    expect(gap).toEqual({ state: { word: 1, length: 0, phase: "typing" }, delay: 350 });

    const typed = typewriterStep(gap.state, words, HERO_TIMING);
    expect(typed).toEqual({ state: { word: 1, length: 1, phase: "typing" }, delay: 90 });
  });

  it("al completar la palabra la sostiene", () => {
    const held = typewriterStep({ word: 1, length: 2, phase: "typing" }, words, HERO_TIMING);
    expect(held).toEqual({ state: { word: 1, length: 3, phase: "holding" }, delay: 2200 });
  });

  it("después de la última vuelve a la primera", () => {
    const next = typewriterStep({ word: 1, length: 1, phase: "deleting" }, words, HERO_TIMING);
    expect(next.state).toEqual({ word: 0, length: 0, phase: "typing" });
  });

  it("el texto visible es el prefijo de la palabra actual", () => {
    expect(typewriterText({ word: 1, length: 2, phase: "typing" }, words)).toBe("Cd");
  });
});
