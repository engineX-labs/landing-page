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
