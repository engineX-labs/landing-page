import { defineConfig } from "@playwright/test";

// `npm run capturas`: saca las capturas de la app que muestran las escenas del producto.
// No es parte de los tests: escribe los JPG en src/assets/capturas/.
export default defineConfig({
  testDir: "scripts/capturas",
  testMatch: "capturas.spec.ts",
  fullyParallel: false,
  workers: 1,
  timeout: 120_000,
  reporter: "list",
  globalSetup: "./scripts/capturas/global-setup.ts",
  use: {
    channel: "chrome",
    colorScheme: "dark",
    deviceScaleFactor: 2,
    locale: "es-AR",
    timezoneId: "America/Argentina/Buenos_Aires",
  },
});
