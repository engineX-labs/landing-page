// Máquina de escribir del hero (puro): escribe una palabra letra por letra, la sostiene, la borra y
// pasa a la siguiente. El script solo encadena los pasos con setTimeout.

export type TypewriterPhase = "typing" | "holding" | "deleting";

export interface TypewriterState {
  word: number;
  length: number;
  phase: TypewriterPhase;
}

export interface TypewriterTiming {
  typeMs: number;
  deleteMs: number;
  holdMs: number;
  gapMs: number;
}

/** El verbo del título: escribe 90 ms por letra, queda 2200 ms, borra 45 ms por letra, pausa 350 ms. */
export const HERO_TIMING: TypewriterTiming = { typeMs: 90, deleteMs: 45, holdMs: 2200, gapMs: 350 };

/** El chat de demostración, más rápido porque las frases son largas. */
export const DEMO_TIMING: TypewriterTiming = { typeMs: 45, deleteMs: 20, holdMs: 1800, gapMs: 300 };

/** Arranca con la primera palabra completa: es la misma que se ve sin JavaScript. */
export function initialTypewriterState(words: readonly string[]): TypewriterState {
  return { word: 0, length: words[0]?.length ?? 0, phase: "holding" };
}

export function typewriterStep(
  state: TypewriterState,
  words: readonly string[],
  timing: TypewriterTiming,
): { state: TypewriterState; delay: number } {
  const { word, length, phase } = state;
  if (phase === "holding") {
    return { state: { word, length, phase: "deleting" }, delay: timing.deleteMs };
  }
  if (phase === "typing") {
    const next = length + 1;
    const full = next >= (words[word]?.length ?? 0);
    return full
      ? { state: { word, length: next, phase: "holding" }, delay: timing.holdMs }
      : { state: { word, length: next, phase: "typing" }, delay: timing.typeMs };
  }
  const next = length - 1;
  if (next > 0) return { state: { word, length: next, phase: "deleting" }, delay: timing.deleteMs };
  const following = words.length > 0 ? (word + 1) % words.length : 0;
  return { state: { word: following, length: 0, phase: "typing" }, delay: timing.gapMs };
}

export function typewriterText(state: TypewriterState, words: readonly string[]): string {
  return (words[state.word] ?? "").slice(0, state.length);
}
