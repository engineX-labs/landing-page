// Cálculos de la interfaz de Social Engine, puros para poder testearlos sin navegador.

interface ConnectorInput {
  /** `getBoundingClientRect().top` del conector. */
  top: number;
  height: number;
  /** Alto de la ventana. */
  viewport: number;
  reducedMotion?: boolean;
}

/**
 * `stroke-dashoffset` de la línea (con `pathLength=1`): 1 sin dibujar, 0 completa.
 * Empieza cuando el conector asoma por el 85 % de la pantalla y termina cuando su base llega al 55 %.
 */
export function connectorOffset({ top, height, viewport, reducedMotion }: ConnectorInput): number {
  if (reducedMotion) return 0;
  const progress = (viewport * 0.85 - top) / (height + viewport * 0.3);
  return 1 - Math.min(1, Math.max(0, progress));
}

/**
 * Índice de la última sección cuyo borde superior ya pasó la línea (px desde arriba de la pantalla), o
 * -1 si ninguna llegó. La marca sale de dónde está la página y no de qué cruzó una franja, así no queda
 * vieja después de un salto ni dentro de contenido que no está en la lista.
 */
export function currentSection(tops: readonly number[], line: number): number {
  let current = -1;
  tops.forEach((top, i) => {
    if (top <= line) current = i;
  });
  return current;
}
