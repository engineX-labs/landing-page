// Equipos modestos: el vidrio (backdrop-filter) se cambia por fondo sólido para que el scroll no se trabe.
// Safari no informa deviceMemory: en iPhone el vidrio queda, por eso se limitan las capas en pantalla.

export const FX_LITE_MAX_MEMORY_GB = 4;
export const FX_LITE_MAX_CORES = 2;

/** ¿Conviene apagar el vidrio? Un dato que el navegador no informa no cuenta. */
export function isLowEndDevice(
  deviceMemory: number | undefined,
  cores: number | undefined,
): boolean {
  if (deviceMemory !== undefined && deviceMemory <= FX_LITE_MAX_MEMORY_GB) return true;
  if (cores !== undefined && cores <= FX_LITE_MAX_CORES) return true;
  return false;
}

/** Script inline del <head>: la misma regla, antes del primer pintado. */
export const fxLiteInitScript = `(function(){var n=navigator,m=n.deviceMemory,c=n.hardwareConcurrency;if((m!==undefined&&m<=${FX_LITE_MAX_MEMORY_GB})||(c!==undefined&&c<=${FX_LITE_MAX_CORES}))document.documentElement.classList.add("fx-lite")})();`;
