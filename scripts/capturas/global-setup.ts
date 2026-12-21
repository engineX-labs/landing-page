// Antes de las capturas: levanta dos copias del front (app completa y onboarding) y las apaga al final.
import { existsSync } from "node:fs";
import path from "node:path";
import { startFrontend } from "./servidor-app";

export const APP_PORT = 5199;
export const ONBOARDING_PORT = 5198;

export default async function globalSetup() {
  const frontendDir = path.resolve(process.env.FRONTEND_DIR || "../frontend-social-engine");
  if (!existsSync(path.join(frontendDir, "vite.config.ts"))) {
    throw new Error(
      `No encuentro el front de Social Engine en ${frontendDir}. Clonalo al lado de la landing o indicá la carpeta con FRONTEND_DIR.`,
    );
  }
  if (!existsSync(path.join(frontendDir, "node_modules"))) {
    throw new Error(`El front en ${frontendDir} no tiene dependencias: corré npm ci ahí primero.`);
  }
  const stops = await Promise.all([
    startFrontend({ frontendDir, port: APP_PORT, mockEstado: "completed" }),
    startFrontend({ frontendDir, port: ONBOARDING_PORT, mockEstado: "ready_for_oauth" }),
  ]);
  return async () => {
    await Promise.all(stops.map((stop) => stop()));
  };
}
